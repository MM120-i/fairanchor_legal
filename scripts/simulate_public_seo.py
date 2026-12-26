"""Rehearse the public build in isolation. Never change site.json or web/out."""

import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from check_seo import audit

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--launch", action="store_true", help="Require actual approvals")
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
            fixture["content_status"] = "approved"
            fixture["approvals"] = dict.fromkeys(fixture["approvals"], True)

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

        if 'name="fairanchor-live"' not in (output / "contact-definition.html").read_text(encoding="utf-8"):
            raise SystemExit("Missing live Netlify form definition.")
        
        if "noindex" in (output / "_headers").read_text(encoding="utf-8").lower():
            raise SystemExit("Public export still blocks indexing.")
        
        audit(output, fixture["website_url"].rstrip("/"))

        if args.performance:
            subprocess.run(
                ["node", "scripts/check-performance.mjs", output], cwd=WEB, check=True
            )


if __name__ == "__main__":
    main()
