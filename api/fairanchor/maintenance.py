"""Local synthetic-data maintenance; not evidence of production disaster recovery."""

import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path
from sqlalchemy import delete, select
from fairanchor.models import Alert, Inquiry, MockLead, RateWindow

RETENTION_SECONDS = 7 * 24 * 60 * 60


def purge_fixtures(factory, now: int) -> int:
    """
    Expire synthetic records, including held failures, after seven days.
    Active deliveries are excluded. Real client retention requires a separate policy.
    """
    with factory.begin() as session:
        expired = session.scalars(
            select(Inquiry).where(
                Inquiry.created_at < now - RETENTION_SECONDS,
                Inquiry.state != "sending",
            )
        ).all()

        for inquiry in expired:
            session.execute(delete(Alert).where(Alert.inquiry_id == inquiry.id))
            session.execute(delete(MockLead).where(MockLead.submission_key == inquiry.submission_key))
            session.delete(inquiry)

        session.execute(delete(RateWindow).where(RateWindow.minute < now // 60 - 2))
        
        return len(expired)


def verify_sqlite_restore(source: Path) -> int:
    if not source.is_file():
        raise ValueError("Initialize the local fixture database first.")
    
    with tempfile.TemporaryDirectory(prefix="fairanchor-db-restore-") as folder:
        restored_path = Path(folder) / "restored.sqlite3"
        with (
            closing(sqlite3.connect(source)) as original,
            closing(sqlite3.connect(restored_path)) as restored,
        ):
            original.backup(restored)

            if restored.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                raise RuntimeError("Restored database failed its integrity check.")
            
            original_dump = tuple(original.iterdump())
            restored_dump = tuple(restored.iterdump())

            if original_dump != restored_dump:
                raise RuntimeError("Database restore contents do not match.")
            
            return restored.execute("SELECT count(*) FROM inquiries").fetchone()[0]
