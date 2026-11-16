from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import pytest
from sqlalchemy import func, select, update
from fairanchor.connector import MockConnector
from fairanchor.delivery import deliver_one, reconcile, recover_expired
from fairanchor.intake import SubmissionConflict, receive
from fairanchor.models import Alert, Inquiry, MockLead
from fairanchor.schemas import DemoSubmission

NOW = 1_800_000_000


def submit(factory, scenario="success", key=None):
    return receive(factory, DemoSubmission(scenario=scenario), key or str(uuid4()), NOW)


def row(factory, reference):
    with factory() as session:
        return session.get(Inquiry, reference)


def count(factory, model):
    with factory() as session:
        return session.scalar(select(func.count()).select_from(model))


def test_receipt_is_durable_before_delivery(database):
    _, factory = database
    receipt = submit(factory)
    assert receipt.receipt_status == "saved"
    assert receipt.delivery_status == "queued"
    assert row(factory, receipt.reference).payload["email"] == "fictional@example.invalid"
    assert count(factory, MockLead) == 0
    assert deliver_one(factory, MockConnector(factory), NOW)
    assert row(factory, receipt.reference).state == "delivered"
    assert count(factory, MockLead) == 1


def test_duplicate_submissions_share_receipt_even_concurrently(database):
    _, factory = database
    key = str(uuid4())

    with ThreadPoolExecutor(max_workers=4) as pool:
        receipts = list(pool.map(lambda _: submit(factory, key=key), range(4)))

    assert len({receipt.reference for receipt in receipts}) == 1
    assert count(factory, Inquiry) == 1


def test_key_cannot_be_reused_for_different_request(database):
    _, factory = database
    key = str(uuid4())
    submit(factory, key=key)

    with pytest.raises(SubmissionConflict):
        submit(factory, scenario="rejected", key=key)


def test_retry_is_delayed_then_succeeds(database):
    _, factory = database
    reference = submit(factory, "retry_then_success").reference
    connector = MockConnector(factory)
    deliver_one(factory, connector, NOW)
    assert row(factory, reference).state == "retry_wait"
    assert not deliver_one(factory, connector, NOW + 29)
    assert deliver_one(factory, connector, NOW + 30)
    assert row(factory, reference).state == "delivered"
    assert row(factory, reference).attempts == 2


def test_retries_stop_and_durable_alert_survives_new_session(database):
    _, factory = database
    reference = submit(factory, "unavailable").reference
    connector = MockConnector(factory)

    for when in (NOW, NOW + 30, NOW + 150):
        assert deliver_one(factory, connector, when)

    assert not deliver_one(factory, connector, NOW + 1000)
    assert row(factory, reference).state == "failed"
    assert row(factory, reference).attempts == 3

    with factory() as session:
        assert "attempts_exhausted" in session.scalars(select(Alert.code)).all()


@pytest.mark.parametrize(
    "scenario,expected,leads",
    [
        ("timeout_after_save", "delivered", 1),
        ("timeout_before_save", "manual_review", 0),
    ],
)
def test_ambiguous_timeout_never_resends(database, scenario, expected, leads):
    _, factory = database
    reference = submit(factory, scenario).reference
    connector = MockConnector(factory)
    deliver_one(factory, connector, NOW)
    assert row(factory, reference).state == "needs_reconciliation"
    assert not deliver_one(factory, connector, NOW + 1000)
    assert reconcile(factory, connector, reference, NOW + 1000) == expected
    assert reconcile(factory, connector, reference, NOW + 1001) == expected
    assert row(factory, reference).attempts == 1
    assert count(factory, MockLead) == leads


def test_crash_after_remote_save_is_reconciled_without_resend(database):
    _, factory = database
    reference = submit(factory).reference

    with factory.begin() as session:
        session.execute(
            update(Inquiry)
            .where(Inquiry.id == reference)
            .values(state="sending", lease_token=str(uuid4()), lease_until=NOW + 60, attempts=1)
        )

    connector = MockConnector(factory)
    connector.send(row(factory, reference), NOW)
    assert recover_expired(factory, NOW + 59) == 0
    assert recover_expired(factory, NOW + 60) == 1
    assert reconcile(factory, connector, reference, NOW + 61) == "delivered"
    assert count(factory, MockLead) == 1


def test_concurrent_workers_do_not_duplicate_delivery(database):
    _, factory = database
    reference = submit(factory).reference
    connector = MockConnector(factory)

    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(lambda _: deliver_one(factory, connector, NOW), range(4)))

    assert count(factory, MockLead) == 1
    assert row(factory, reference).attempts == 1


def test_permanent_rejection_does_not_retry(database):
    _, factory = database
    reference = submit(factory, "rejected").reference
    connector = MockConnector(factory)
    deliver_one(factory, connector, NOW)
    assert row(factory, reference).state == "failed"
    assert not deliver_one(factory, connector, NOW + 1000)


def test_exception_details_are_not_logged(database, caplog):
    _, factory = database
    reference = submit(factory).reference

    class BrokenConnector:
        def send(self, inquiry, now):
            raise RuntimeError("private@example.invalid secret case details")

    deliver_one(factory, BrokenConnector(), NOW)
    assert row(factory, reference).state == "needs_reconciliation"
    assert "private@example.invalid" not in caplog.text
    assert "secret case details" not in caplog.text


def test_lookup_failure_leaves_delivery_held(database):
    _, factory = database
    reference = submit(factory, "timeout_after_save").reference
    connector = MockConnector(factory)
    deliver_one(factory, connector, NOW)

    class BrokenLookup:
        def lookup(self, key):
            raise TimeoutError

    with pytest.raises(TimeoutError):
        reconcile(factory, BrokenLookup(), reference, NOW + 100)
        
    assert row(factory, reference).state == "needs_reconciliation"
