"""Exercise a temporary source archive restore; this is not a production backup."""

import hashlib
from pathlib import Path
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
INCLUDED = ("README.md", ".gitignore", ".env.example", "netlify.toml", "config", "scripts", "tests", "preview", "web", "api", ".github")


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    # Include new source files during development, but obey Git's ignore rules.
    result = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=ROOT, check=True, capture_output=True,
    )

    from check_repository import forbidden

    sources = []

    for name in sorted(set(result.stdout.decode("utf-8").split("\0"))):
        if not name or forbidden(name) or Path(name).parts[0] not in INCLUDED:
            continue

        path = ROOT / name

        if path.is_file() and not path.is_symlink():
            sources.append(path)

    with tempfile.TemporaryDirectory(prefix="fairanchor-restore-") as temporary:
        temporary = Path(temporary)
        archive_path = temporary / "source.zip"
        restored = temporary / "restored"

        with zipfile.ZipFile(archive_path, "w", zipfile.ZIP_DEFLATED) as archive:
            for source in sources:
                archive.write(source, source.relative_to(ROOT))

        with zipfile.ZipFile(archive_path) as archive:
            archive.extractall(restored)

        for source in sources:
            target = restored / source.relative_to(ROOT)
            
            if digest(source) != digest(target):
                raise RuntimeError(f"Restore mismatch: {source.name}")

        print(f"Source restore passed: {len(sources)} files match SHA-256 hashes.")
        print("Temporary archive removed on exit. Business-owned off-site backup and hosted static rollback remain pending.")


if __name__ == "__main__":
    main()
