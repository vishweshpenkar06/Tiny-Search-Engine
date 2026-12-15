import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

from core.backup import restore_backup


backup_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else BACKEND / "data" / "backups" / "latest"
db_path = Path(sys.argv[2]) if len(sys.argv) > 2 else BACKEND / "data" / "index.db"
restore_backup(backup_dir, db_path, db_path.parent / "uploads")
print(f"Restored from: {backup_dir}")
