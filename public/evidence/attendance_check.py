"""Run from FACE_RECOGNIZER_ATTENDANCE (2f5beef) with python3 attendance_check.py."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path.cwd()))
from database import AttendanceDB

with TemporaryDirectory() as folder:
    db = AttendanceDB(str(Path(folder) / "sample.db"))
    for name in ("A", "A", "B", "A"):
        inserted = db.log_attendance(name, 70)
        print(name, "logged" if inserted else "cooldown")
    rows = db.get_today_attendance()
    assert [row["name"] for row in rows] == ["A", "B"]
    print(len(rows), "rows in SQLite")
