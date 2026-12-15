import sqlite3
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from core.backup import create_backup, restore_backup, verify_backup


class BackupTests(unittest.TestCase):
    def test_create_verify_restore_roundtrip(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            db_path = root / "index.db"
            upload_dir = root / "uploads" / "batch"
            upload_dir.mkdir(parents=True)
            (upload_dir / "doc.txt").write_text("hello", encoding="utf-8")
            connection = sqlite3.connect(str(db_path))
            connection.execute("CREATE TABLE documents (id TEXT PRIMARY KEY, body TEXT)")
            connection.execute("INSERT INTO documents VALUES ('d1', 'retrieval')")
            connection.commit()
            connection.close()

            backup_dir = root / "backup"
            create_backup(db_path, root / "uploads", backup_dir)
            manifest = verify_backup(backup_dir)
            self.assertEqual(manifest["integrity"], "ok")
            self.assertEqual(manifest["upload_files"], 1)

            connection = sqlite3.connect(str(db_path))
            connection.execute("DELETE FROM documents")
            connection.commit()
            connection.close()
            (upload_dir / "doc.txt").unlink()

            restore_backup(backup_dir, db_path, root / "uploads")
            connection = sqlite3.connect(str(db_path))
            row = connection.execute("SELECT body FROM documents WHERE id='d1'").fetchone()
            connection.close()
            self.assertEqual(row, ("retrieval",))
            self.assertTrue((upload_dir / "doc.txt").is_file())

    def test_missing_manifest_is_rejected(self):
        with TemporaryDirectory() as tmp:
            with self.assertRaisesRegex(ValueError, "manifest"):
                verify_backup(Path(tmp))


if __name__ == "__main__":
    unittest.main()
