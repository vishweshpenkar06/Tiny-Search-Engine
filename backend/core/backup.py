import json
import shutil
import sqlite3
from datetime import datetime, timezone
from pathlib import Path


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _copy_database(source: Path, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    src = sqlite3.connect(str(source))
    dst = sqlite3.connect(str(destination))
    try:
        src.backup(dst)
    finally:
        dst.close()
        src.close()


def _count_uploads(upload_dir: Path) -> int:
    if not upload_dir.exists():
        return 0
    return sum(1 for path in upload_dir.rglob("*") if path.is_file())


def create_backup(db_path: str | Path, upload_dir: str | Path, output_dir: str | Path) -> Path:
    db_path = Path(db_path)
    upload_dir = Path(upload_dir)
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    snapshot = output_dir / "index.db"
    _copy_database(db_path, snapshot)
    backup_uploads = output_dir / "uploads"
    if upload_dir.exists():
        shutil.copytree(upload_dir, backup_uploads, dirs_exist_ok=True)
    manifest = {
        "created_at": _now(),
        "database": "index.db",
        "uploads": "uploads",
        "upload_files": _count_uploads(backup_uploads),
    }
    (output_dir / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return output_dir


def verify_backup(backup_dir: str | Path) -> dict:
    backup_dir = Path(backup_dir)
    manifest_path = backup_dir / "manifest.json"
    if not manifest_path.is_file():
        raise ValueError("Backup manifest is missing")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    database = backup_dir / str(manifest.get("database", "index.db"))
    if not database.is_file():
        raise ValueError("Backup database is missing")
    connection = sqlite3.connect(str(database))
    try:
        row = connection.execute("PRAGMA integrity_check").fetchone()
    finally:
        connection.close()
    if not row or row[0] != "ok":
        raise ValueError("Backup database integrity check failed")
    manifest["integrity"] = "ok"
    return manifest


def restore_backup(backup_dir: str | Path, db_path: str | Path, upload_dir: str | Path) -> None:
    backup_dir = Path(backup_dir)
    manifest = verify_backup(backup_dir)
    db_path = Path(db_path)
    upload_dir = Path(upload_dir)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    _copy_database(backup_dir / str(manifest.get("database", "index.db")), db_path)
    source_uploads = backup_dir / str(manifest.get("uploads", "uploads"))
    if upload_dir.exists():
        shutil.rmtree(upload_dir)
    if source_uploads.exists():
        shutil.copytree(source_uploads, upload_dir)
