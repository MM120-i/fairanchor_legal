from uuid import uuid4

import pytest
from sqlalchemy import event, func, select
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from fairanchor.config import Settings
from fairanchor.models import Inquiry


def post(client, body=None, key=None):
    return client.post(
        "/api/dev/inquiries",
        json=body or {"scenario": "success"},
        headers={"Idempotency-Key": key or str(uuid4())},
    )


def test_api_receipt_and_duplicate(client, database):
    key = str(uuid4())
    first = post(client, key=key)
    second = post(client, key=key)
    assert first.status_code == second.status_code == 202
    assert first.json() == second.json()
    assert first.json()["delivery_status"] == "queued"
    assert first.headers["cache-control"] == "no-store"
    assert first.headers["x-robots-tag"] == "noindex, nofollow"

    with database[1]() as session:
        assert session.scalar(select(func.count()).select_from(Inquiry)) == 1


def test_authentication_required(client):
    client.headers.clear()
    assert post(client).status_code == 401


def test_arbitrary_contact_data_is_rejected_without_echo(client):
    response = post(client, {"email": "private@example.invalid", "message": "private case"})
    assert response.status_code == 422
    assert "private" not in response.text


def test_key_is_required(client):
    assert client.post("/api/dev/inquiries", json={}).status_code == 422


def test_conflicting_payload_is_409(client):
    key = str(uuid4())
    post(client, key=key)
    assert post(client, {"scenario": "rejected"}, key=key).status_code == 409


def test_database_failure_never_returns_success(client, monkeypatch):
    def unavailable(*args, **kwargs):
        raise OperationalError("private SQL", {}, Exception("private DB detail"))

    monkeypatch.setattr("fairanchor.app.receive", unavailable)
    response = post(client)
    assert response.status_code == 503
    assert "private" not in response.text
    assert "reference" not in response.json()


def test_rate_limit_survives_separate_requests(client, monkeypatch):
    monkeypatch.setattr("fairanchor.app.time.time", lambda: 1_800_000_000)

    for _ in range(20):
        assert post(client).status_code == 202

    assert post(client).status_code == 429


def test_failed_commit_leaves_no_receipt_or_inquiry(client, database):
    def fail_inquiry_commit(session):
        if any(isinstance(item, Inquiry) for item in session.new):
            raise OperationalError("commit", {}, Exception("unavailable"))

    event.listen(Session, "before_commit", fail_inquiry_commit)

    try:
        response = post(client)
    finally:
        event.remove(Session, "before_commit", fail_inquiry_commit)

    assert response.status_code == 503

    with database[1]() as session:
        assert session.scalar(select(func.count()).select_from(Inquiry)) == 0


def test_large_body_rejected(client):
    response = client.post(
        "/api/dev/inquiries", content="x" * 2049, headers={"Content-Type": "application/json"}
    )
    assert response.status_code == 413


def test_query_parameters_rejected_without_echo(client):
    response = client.get("/health?email=private@example.invalid")
    assert response.status_code == 400
    assert "private" not in response.text


@pytest.mark.parametrize(
    "changes", [{"environment": "production"}, {"connector": "clio"}, {"token": ""}]
)
def test_unsafe_settings_refused(changes):
    config = {"database_url": "sqlite:///test.sqlite3", "token": "a" * 40}

    with pytest.raises(ValueError):
        Settings(**(config | changes))


WEBSITE_BODY = {
    "first_name": "Fictional",
    "last_name": "Example",
    "email": "fictional@example.invalid",
    "city": "Toronto",
    "matter_type": "speeding-tickets",
    "message": "Fictional inquiry for the website test.",
    "consent": True,
    "website": "",
}


def test_website_inquiry_persists_and_deduplicates(client, database):
    key = str(uuid4())
    headers = {"Idempotency-Key": key}
    first = client.post("/api/intake", json=WEBSITE_BODY, headers=headers)
    second = client.post("/api/intake", json=WEBSITE_BODY, headers=headers)
    assert first.status_code == second.status_code == 202
    assert first.json() == second.json()
    with database[1]() as session:
        row = session.get(Inquiry, first.json()["reference"])
        assert row.payload["message"] == WEBSITE_BODY["message"]


@pytest.mark.parametrize(
    "change",
    [
        {"email": "person@example.com"},
        {"first_name": "Real"},
        {"consent": False},
        {"website": "spam"},
        {"matter_type": "unknown"},
        {"message": "x" * 501},
    ],
)
def test_website_rejects_invalid_or_real_identity(client, change):
    response = client.post(
        "/api/intake", json=WEBSITE_BODY | change, headers={"Idempotency-Key": str(uuid4())}
    )
    assert response.status_code == 422
    assert "person@example.com" not in response.text
