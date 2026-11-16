"""Validate shared configuration and fail closed before production builds."""

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = ("firm_name", "website_url", "business_phone", "business_email", "service_area")
APPROVALS = ("business_details", "content", "privacy", "accounts", "vendors", "recovery", "deployment")


def validate(config: dict, production: bool = False) -> list[str]:
    errors = []

    if not isinstance(config.get("dummy_data"), bool):
        errors.append("dummy_data must be an explicit boolean.")

    if not production:
        return errors

    if config.get("dummy_data") is not False:
        errors.append("Production is blocked while dummy data is enabled.")

    for field in REQUIRED:
        value = config.get(field)
        if not value or any(marker in str(value).lower() for marker in ("dummy", "example.", "555-")):
            errors.append(f"Verified value required: {field}")

    for approval in APPROVALS:
        if config.get("approvals", {}).get(approval) is not True:
            errors.append(f"Approval required: {approval}")

    if config.get("notary_enabled") and config.get("notary_verified") is not True:
        errors.append("Notary advertising requires verified appointment.")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--production", action="store_true")
    args = parser.parse_args()
    config = json.loads((ROOT / "config/site.json").read_text(encoding="utf-8"))
    errors = validate(config, args.production)

    for error in errors:
        print(f"ERROR: {error}")

    if not errors:
        print("Configuration check passed.")

    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
