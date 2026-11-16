from uuid import uuid4

from sqlalchemy import func, select

from fairanchor.connector import MockConnector
from fairanchor.database import initialize, make_engine, sessions
from fairanchor.delivery import deliver_one
from fairanchor.intake import receive
from fairanchor.maintenance import RETENTION_SECONDS, purge_fixtures, verify_sqlite_restore
from fairanchor.models import Alert, Inquiry, MockLead
from fairanchor.schemas import DemoSubmission


def test_expired_fixtures_are_removed_with_related_records(database):
    _, factory = database
    now = 1_800_000_000
    receive(factory, DemoSubmission(scenario="timeout_after_save"), str(uuid4()), now)
    deliver_one(factory, MockConnector(factory), now)
    assert purge_fixtures(factory, now + RETENTION_SECONDS) == 0
    assert purge_fixtures(factory, now + RETENTION_SECONDS + 1) == 1
    
    with factory() as session:
        for model in (Inquiry, MockLead, Alert):
            assert session.scalar(select(func.count()).select_from(model)) == 0


def test_actual_sqlite_backup_and_restore(tmp_path):
    path = tmp_path / "source.sqlite3"
    engine = make_engine(f"sqlite:///{path}")
    initialize(engine)
    factory = sessions(engine)
    receive(factory, DemoSubmission(), str(uuid4()), 1_800_000_000)
    assert verify_sqlite_restore(path) == 1
    engine.dispose()
