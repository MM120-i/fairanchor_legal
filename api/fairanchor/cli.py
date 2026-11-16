"""Local operator commands. Outputs contain references and status codes only."""

import argparse
import json
import time
from pathlib import Path
from uuid import UUID, uuid4

import uvicorn
from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError

from fairanchor.config import Settings
from fairanchor.connector import MockConnector
from fairanchor.database import initialize, make_engine, sessions
from fairanchor.delivery import deliver_one, reconcile, recover_expired
from fairanchor.intake import receive
from fairanchor.maintenance import purge_fixtures, verify_sqlite_restore
from fairanchor.models import Alert, Inquiry
from fairanchor.schemas import DemoSubmission


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    
    for name in ("init", "serve", "worker", "alerts", "purge", "verify-restore"):
        commands.add_parser(name)

    demo = commands.add_parser("demo")
    demo.add_argument(
        "--scenario",
        choices=[
            "success",
            "retry_then_success",
            "unavailable",
            "rejected",
            "timeout_after_save",
            "timeout_before_save",
        ],
        default="success",
    )
    demo.add_argument("--key", type=UUID)

    for name in ("status", "reconcile"):
        commands.add_parser(name).add_argument("reference", type=UUID)

    args = parser.parse_args()

    try:
        settings = Settings.from_environment()
        engine = make_engine(settings.database_url)
        factory = sessions(engine)
        connector = MockConnector(factory)
        now = int(time.time())

        if args.command == "serve":
            # Never trust forwarded IPs; never log potentially sensitive URL queries.
            uvicorn.run(
                "fairanchor.app:create_app",
                factory=True,
                host="127.0.0.1",
                port=8001,
                access_log=False,
                proxy_headers=False,
            )

        elif args.command == "init":
            initialize(engine)
            print("Initialized fictional development database.")

        elif args.command == "demo":
            key = str(args.key or uuid4())
            receipt = receive(factory, DemoSubmission(scenario=args.scenario), key, now)
            print(json.dumps({"submission_key": key, **receipt.model_dump()}))

        elif args.command == "worker":
            # One bounded batch, not a hidden background daemon.
            processed = 0

            for _ in range(20):
                if not deliver_one(factory, connector, now):
                    break

                processed += 1

            with factory() as session:
                held = session.scalar(
                    select(func.count())
                    .select_from(Inquiry)
                    .where(Inquiry.state.in_(["failed", "needs_reconciliation", "manual_review"]))
                )

            print(
                json.dumps(
                    {
                        "processed": processed,
                        "attention_required": held,
                        "alert_command": "python -m fairanchor.cli alerts",
                    }
                )
            )
        elif args.command == "reconcile":
            state = reconcile(factory, connector, str(args.reference), now)
            print(json.dumps({"reference": str(args.reference), "delivery_status": state}))

        elif args.command == "status":
            with factory() as session:
                row = session.get(Inquiry, str(args.reference))

                if row is None:
                    raise LookupError
                
                print(
                    json.dumps(
                        {
                            "reference": row.id,
                            "receipt_status": "saved",
                            "delivery_status": row.state,
                            "attempts": row.attempts,
                            "next_attempt_at": row.next_attempt_at,
                        }
                    )
                )
        elif args.command == "alerts":
            with factory() as session:
                rows = session.scalars(select(Alert).order_by(Alert.created_at).limit(100)).all()
                print(
                    json.dumps(
                        [
                            {
                                "reference": row.inquiry_id,
                                "code": row.code,
                                "created_at": row.created_at,
                            }
                            for row in rows
                        ]
                    )
                )
                
        elif args.command == "purge":
            recover_expired(factory, now)
            print(json.dumps({"purged": purge_fixtures(factory, now)}))

        elif args.command == "verify-restore":
            if engine.dialect.name != "sqlite":
                raise ValueError("This local recovery exercise requires SQLite.")
            
            count = verify_sqlite_restore(Path(engine.url.database))

            print(
                json.dumps(
                    {
                        "restore": "passed",
                        "fictional_inquiries": count,
                        "production_recovery_verified": False,
                    }
                )
            )

        engine.dispose()

        return 0
    
    except (SQLAlchemyError, LookupError):
        print("Operation incomplete. Check initialization, reference, and database availability.")
        return 1
    
    except ValueError:
        print("Invalid configuration. Check api/README.md; production and real data are disabled.")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
