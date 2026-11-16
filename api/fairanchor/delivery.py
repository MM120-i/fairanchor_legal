"""Durable, bounded delivery. Expired worker leases require reconciliation, not resend."""

import logging
from uuid import uuid4
from sqlalchemy import select, update

from fairanchor.connector import (
    AmbiguousDelivery,
    Connector,
    PermanentRejection,
    RetryableRejection,
)

from fairanchor.models import Alert, Inquiry

logger = logging.getLogger("fairanchor.delivery")

MAX_ATTEMPTS = 3
BACKOFF_SECONDS = (30, 120)
LEASE_SECONDS = 60


def add_alert(session, inquiry_id: str, code: str, now: int) -> None:
    existing = session.scalar(
        select(Alert.id).where(Alert.inquiry_id == inquiry_id, Alert.code == code)
    )

    if existing is None:
        session.add(Alert(id=str(uuid4()), inquiry_id=inquiry_id, code=code, created_at=now))


def recover_expired(factory, now: int) -> int:
    recovered = 0

    with factory.begin() as session:
        rows = session.scalars(
            select(Inquiry.id).where(Inquiry.state == "sending", Inquiry.lease_until <= now)
        ).all()

        for inquiry_id in rows:
            result = session.execute(
                update(Inquiry)
                .where(
                    Inquiry.id == inquiry_id, Inquiry.state == "sending", Inquiry.lease_until <= now
                )
                .values(state="needs_reconciliation", lease_token=None, lease_until=None)
            )

            if result.rowcount == 1:
                recovered += 1
                add_alert(session, inquiry_id, "worker_interrupted", now)

    return recovered


def deliver_one(factory, connector: Connector, now: int) -> bool:
    recover_expired(factory, now)
    token = str(uuid4())

    with factory.begin() as session:
        inquiry_id = session.scalar(
            select(Inquiry.id)
            .where(
                Inquiry.state.in_(["queued", "retry_wait"]),
                Inquiry.next_attempt_at <= now,
                Inquiry.attempts < MAX_ATTEMPTS,
            )
            .order_by(Inquiry.created_at, Inquiry.id)
            .limit(1)
        )

        if inquiry_id is None:
            return False

        # Compare-and-set: concurrent workers cannot both claim this inquiry.
        claimed = session.execute(
            update(Inquiry)
            .where(
                Inquiry.id == inquiry_id,
                Inquiry.state.in_(["queued", "retry_wait"]),
                Inquiry.next_attempt_at <= now,
                Inquiry.attempts < MAX_ATTEMPTS,
            )
            .values(
                state="sending",
                attempts=Inquiry.attempts + 1,
                lease_token=token,
                lease_until=now + LEASE_SECONDS,
            )
        )

        if claimed.rowcount != 1:
            return False
        
        inquiry = session.get(Inquiry, inquiry_id)

    # No database transaction is held open while the connector runs.
    remote_id = None
    next_attempt = now
    code = None

    try:
        remote_id = connector.send(inquiry, now)
        state = "delivered"
    except RetryableRejection:
        if inquiry.attempts < MAX_ATTEMPTS:
            state = "retry_wait"
            next_attempt = now + BACKOFF_SECONDS[inquiry.attempts - 1]
            code = "retry_scheduled"
        else:
            state, code = "failed", "attempts_exhausted"
    except PermanentRejection:
        state, code = "failed", "delivery_rejected"
    except (AmbiguousDelivery, TimeoutError):
        state, code = "needs_reconciliation", "delivery_unknown"
    except Exception:
        # Unknown errors are unsafe to retry. Never log exception text or request data.
        state, code = "needs_reconciliation", "connector_error"

    with factory.begin() as session:
        result = session.execute(
            update(Inquiry)
            .where(
                Inquiry.id == inquiry_id, Inquiry.state == "sending", Inquiry.lease_token == token
            )
            .values(
                state=state,
                remote_id=remote_id,
                next_attempt_at=next_attempt,
                lease_token=None,
                lease_until=None,
            )
        )

        if result.rowcount == 1 and code:
            add_alert(session, inquiry_id, code, now)

    logger.info("delivery_checked reference=%s", inquiry_id)
    return True


def reconcile(factory, connector: Connector, inquiry_id: str, now: int) -> str:
    recover_expired(factory, now)

    with factory() as session:
        inquiry = session.get(Inquiry, inquiry_id)
        
        if inquiry is None:
            raise LookupError("Unknown reference.")
        
        if inquiry.state not in {"needs_reconciliation", "manual_review"}:
            return inquiry.state
        
        previous_state = inquiry.state
        submission_key = inquiry.submission_key

    # Lookup failures leave the inquiry held. Absence is not proof it is safe to resend.
    remote_id = connector.lookup(submission_key)
    state = "delivered" if remote_id else "manual_review"

    with factory.begin() as session:
        result = session.execute(
            update(Inquiry)
            .where(Inquiry.id == inquiry_id, Inquiry.state == previous_state)
            .values(state=state, remote_id=remote_id)
        )

        if result.rowcount == 1 and not remote_id:
            add_alert(session, inquiry_id, "manual_review_required", now)

        current = session.get(Inquiry, inquiry_id)
        return current.state
