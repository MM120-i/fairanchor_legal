"""Rehearse the public build in isolation. Never change site.json or web/out."""

import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from check_deployment import audit_deployment
from check_seo import audit
from test_website import run_browser_tests

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"


def main() -> None:
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--launch", action="store_true", help="Require actual approvals")
    mode.add_argument(
        "--rehearse", action="store_true", help="Exercise the public form locally with mock providers"
    )
    parser.add_argument("--performance", action="store_true", help="Run local Lighthouse checks")
    args = parser.parse_args()
    launch = args.launch
    cache = WEB / ".cache"
    cache.mkdir(exist_ok=True)

    with TemporaryDirectory(dir=cache, prefix="seo-") as directory:
        root = Path(directory)
        app = root / "web"

        for folder in ("src", "public", "scripts"):
            shutil.copytree(WEB / folder, app / folder)

        for filename in ("package.json", "tsconfig.json", "next.config.ts"):
            shutil.copyfile(WEB / filename, app / filename)

        # The nested copy reuses the parent's installed packages.
        with (app / "next.config.ts").open("a", encoding="utf-8") as config:
            config.write(
                '\nif (nextConfig.turbopack) nextConfig.turbopack.root = path.resolve(__dirname, "../../..");\n'
            )

        fixture = json.loads((WEB / "config/site.json").read_text(encoding="utf-8"))

        if not launch:
            print("Rehearsal only. Approvals are simulated in a temporary directory.", flush=True)
            fixture["website_url"] = fixture["website_url"] or "https://seo-fixture.fairanchor.ca"
            fixture["email_verified"] = True
            fixture["hours_confirmed"] = True

            if fixture["receives_clients_in_person"] is None:
                fixture["receives_clients_in_person"] = True

            fixture["content_status"] = "approved"
            # Synthetic dates only in this temporary review copy.
            fixture["privacy_effective_date"] = "2026-02-01"
            fixture["privacy_last_updated"] = "2026-02-05"

            if not fixture["terms"]["effective_date"] or not fixture["terms"]["version"].strip():
                print("Warning: terms.effective_date or terms.version missing. Using rehearsal values only.", flush=True)
                fixture["terms"]["effective_date"] = fixture["terms"]["effective_date"] or "2026-02-01"

                if not fixture["terms"]["version"].strip():
                    fixture["terms"]["version"] = "1.0"

            fixture["approvals"] = dict.fromkeys(fixture["approvals"], True)
            
            if args.rehearse:
                # Mocked in Playwright. These never touch the working configuration.
                fixture.update(
                    ga4_measurement_id="G-TEST000000",
                    search_console_verification="fixture-verification",
                    response_time="Fixture response time.",
                )

        (app / "config").mkdir()
        (app / "config/site.json").write_text(json.dumps(fixture), encoding="utf-8")

        env = dict(os.environ, SITE_RELEASE="public", CONTACT_MODE="live", CONTEXT="production")
        
        if not launch:
            # Format-only fixture in the throwaway build. No provider calls.
            env["TURNSTILE_SITE_KEY"] = "0x" + "F" * 22

        for command in (
            ["node", WEB / "node_modules/next/dist/bin/next", "build"],
            ["node", "scripts/check-export.mjs"],
            ["node", "scripts/prepare-netlify.mjs"],
        ):
            subprocess.run(command, cwd=app, env=env, check=True)

        output = app / "out"

        audit_deployment(output, fixture, public=True)
        audit(output, fixture["website_url"].rstrip("/"), config=fixture)

        if args.rehearse:
            status = run_browser_tests(
                output,
                [
                    "--experimental-strip-types",
                    "tests/release.test.mjs",
                    str(app / "config/site.json"),
                ],
            )
            
            if status:
                raise SystemExit(status)

        if args.performance:
            subprocess.run(
                ["node", "scripts/check-performance.mjs", output], cwd=WEB, check=True
            )


if __name__ == "__main__":
    main()
