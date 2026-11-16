"""Exercise a temporary source archive restore; this is not a production backup."""

import hashlib
from pathlib import Path
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
INCLUDED = ("README.md", ".gitignore", ".env.example", "config", "scripts", "tests", "preview", "web", "api", ".github")


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    sources = []
    for name in INCLUDED:
        path = ROOT / name
        candidates = path.rglob("*") if path.is_dir() else [path]
        sources.extend(p for p in candidates if p.is_file() and "__pycache__" not in p.parts)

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
        print("Temporary archive removed on exit. Encrypted off-site and database recovery remain pending.")


if __name__ == "__main__":
    main()
