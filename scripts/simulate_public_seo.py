"""Build a disposable public SEO fixture. Never change real approval flags or web/out."""

import json
import os
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from check_seo import audit

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
ORIGIN = "https://seo-fixture.fairanchor.ca"


def main() -> None:
    cache = WEB / ".cache"
    cache.mkdir(exist_ok=True)

    with TemporaryDirectory(dir=cache, prefix="seo-") as directory:
        root = Path(directory)
        app = root / "web"

        for folder in ("src", "public"):
            shutil.copytree(WEB / folder, app / folder)
            
        for filename in ("package.json", "tsconfig.json", "next.config.ts"):
            shutil.copyfile(WEB / filename, app / filename)

        # The nested copy reuses the parent's installed packages.
        with (app / "next.config.ts").open("a", encoding="utf-8") as config:
            config.write(
                '\nif (nextConfig.turbopack) nextConfig.turbopack.root = path.resolve(__dirname, "../../..");\n'
            )

        fixture = json.loads((ROOT / "config/site.json").read_text(encoding="utf-8"))
        fixture.update(website_url=ORIGIN, content_status="approved")
        fixture["approvals"] = dict.fromkeys(fixture["approvals"], True)
        (root / "config").mkdir()
        (root / "config/site.json").write_text(json.dumps(fixture), encoding="utf-8")

        # Exercise the real renderer only. This draft is never a release artifact.
        subprocess.run(
            ["node", WEB / "node_modules/next/dist/bin/next", "build"],
            cwd=app,
            env={**os.environ, "SITE_RELEASE": "public"},
            check=True,
        )
        audit(app / "out", ORIGIN)


if __name__ == "__main__":
    main()
