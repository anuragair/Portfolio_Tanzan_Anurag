"""Replay the illustrated sample without a webcam or a personal face database.

From a fresh FACE_RECOGNIZER_ATTENDANCE checkout at 2f5beef with its
dependencies installed, run python3 vision_check.py path/to/vision.webp.
The image is available at https://anuragair.me/marks/vision.webp.
"""
import json
import sys
import tempfile
from pathlib import Path

import cv2
import face_recognition as faces

sys.path.insert(0, str(Path.cwd()))
import config

with tempfile.TemporaryDirectory() as directory:
    config.DATA_DIR = directory
    config.KNOWN_FACES_DIR = str(Path(directory) / "known_faces")
    config.ENCODINGS_FILE = str(Path(directory) / "demo.pkl")
    config.DB_FILE = str(Path(directory) / "demo.db")
    from recognizer import AttendanceRecognizer

    engine = AttendanceRecognizer()
    frame = cv2.imread(sys.argv[1])
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    scaled = cv2.resize(rgb, (0, 0), fx=config.FRAME_SCALE_FACTOR, fy=config.FRAME_SCALE_FACTOR)
    boxes = faces.face_locations(scaled, model=config.DETECTION_MODEL)
    assert len(boxes) == 1
    points = faces.face_landmarks(scaled, boxes)[0]
    paths = {name: [[round(x / config.FRAME_SCALE_FACTOR), round(y / config.FRAME_SCALE_FACTOR)]
                    for x, y in group] for name, group in points.items()}
    steps = []
    for index in range(3):
        if index == 1:
            engine.face_mgr.known_names.append("Sculpture")
            engine.face_mgr.known_encodings.append(faces.face_encodings(rgb)[0])
        engine._process_frame(frame)
        steps.append({
            "status": engine._cached_statuses[0],
            "rows": len(engine.db.get_today_attendance()),
        })
    assert [s["status"] for s in steps] == ["unknown", "new", "cooldown"]
    assert [s["rows"] for s in steps] == [0, 1, 1]
    print(json.dumps({
        "size": frame.shape[0],
        "box": [int(x) for x in engine._cached_locations[0]],
        "features": paths,
        "distance": round(1 - float(engine._cached_confidences[0]) / 100, 4),
        "steps": steps,
    }, indent=2))
