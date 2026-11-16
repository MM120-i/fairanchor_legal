"""No external calls. Mock acceptance is committed separately from local delivery state."""

from typing import Protocol
from uuid import uuid4

from sqlalchemy.exc import IntegrityError

from fairanchor.models import Inquiry, MockLead


class RetryableRejection(Exception):
    """The connector knows the remote system did NOT accept the request."""


class PermanentRejection(Exception):
    pass


class AmbiguousDelivery(Exception):
    """Acceptance is unknown. Never treat this as a normal retry."""


class Connector(Protocol):
    def send(self, inquiry: Inquiry, now: int) -> str: ...
    def lookup(self, submission_key: str) -> str | None: ...


class MockConnector:
    def __init__(self, factory):
        self.factory = factory

    def lookup(self, submission_key: str) -> str | None:
        with self.factory() as session:
            lead = session.get(MockLead, submission_key)
            return lead.remote_id if lead else None

    def send(self, inquiry: Inquiry, now: int) -> str:
        existing = self.lookup(inquiry.submission_key)
        if existing:
            return existing

        if inquiry.scenario == "rejected":
            raise PermanentRejection
        if inquiry.scenario == "unavailable" or (
            inquiry.scenario == "retry_then_success" and inquiry.attempts == 1
        ):
            raise RetryableRejection
        if inquiry.scenario == "timeout_before_save":
            raise AmbiguousDelivery

        remote_id = f"mock-{uuid4()}"
        try:
            with self.factory.begin() as session:
                session.add(
                    MockLead(
                        submission_key=inquiry.submission_key,
                        remote_id=remote_id,
                        created_at=now,
                    )
                )
        except IntegrityError:
            existing = self.lookup(inquiry.submission_key)
            if existing:
                return existing
            raise

        if inquiry.scenario == "timeout_after_save":
            raise AmbiguousDelivery
        return remote_id
