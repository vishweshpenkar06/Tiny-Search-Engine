import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

from core.backup import create_backup


db_path = Path(sys.argv[1]) if len(sys.argv) > 1 else BACKEND / "data" / "index.db"
output = Path(sys.argv[2]) if len(sys.argv) > 2 else BACKEND / "data" / "backups" / "latest"
backup_dir = create_backup(db_path, db_path.parent / "uploads", output)
print(f"Backup created: {backup_dir}")
