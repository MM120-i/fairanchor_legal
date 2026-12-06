import hashlib
import json
from uuid import uuid4

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError

from fairanchor.models import Inquiry, RateWindow
from fairanchor.schemas import DemoSubmission, Receipt, WebsiteInquiry, fixture_payload


class SubmissionConflict(Exception):
    pass


class RateLimited(Exception):
    pass


def limit_requests(factory, now: int, limit: int = 20) -> None:
    """A durable global limit for this single-operator local harness."""
    minute = now // 60

    try:
        with factory.begin() as session:
            session.add(RateWindow(minute=minute, count=0))
    except IntegrityError:
        pass

    with factory.begin() as session:
        result = session.execute(
            update(RateWindow)
            .where(RateWindow.minute == minute, RateWindow.count < limit)
            .values(count=RateWindow.count + 1)
        )

        if result.rowcount != 1:
            raise RateLimited


def receive(factory, submission: DemoSubmission | WebsiteInquiry, key: str, now: int) -> Receipt:
    fingerprint = hashlib.sha256(
        json.dumps(submission.model_dump(), sort_keys=True).encode()
    ).hexdigest()

    def existing_receipt() -> Receipt | None:
        with factory() as session:
            existing = session.scalar(select(Inquiry).where(Inquiry.submission_key == key))

            if existing is None:
                return None

            if existing.fingerprint != fingerprint:
                raise SubmissionConflict

            return Receipt(reference=existing.id, delivery_status=existing.state)

    existing = existing_receipt()

    if existing:
        return existing

    reference = str(uuid4())

    try:
        with factory.begin() as session:
            session.add(
                Inquiry(
                    id=reference,
                    submission_key=key,
                    fingerprint=fingerprint,
                    payload=(
                        submission.model_dump(exclude={"website", "consent"})
                        if isinstance(submission, WebsiteInquiry)
                        else fixture_payload()
                    ),
                    scenario=getattr(submission, "scenario", "success"),
                    created_at=now,
                    next_attempt_at=now,
                )
            )
        # Reached only after the transaction has committed successfully.
        return Receipt(reference=reference, delivery_status="queued")
    except IntegrityError:
        existing = existing_receipt()

        if existing:
            return existing

        raise
