"""JSON file store with cross-platform file locking and atomic writes."""

from __future__ import annotations

import json
import os
import tempfile
import threading
from copy import deepcopy
from pathlib import Path

import portalocker

_lock = threading.Lock()

DEFAULT_STORE = {
    "version": 1,
    "users": [],
    "classes": [],
    "students": [],
    "grade_records": [],
    "settings": {
        "grading_scale": [
            {"min_percent": 90, "letter": "A", "gpa": 4.0},
            {"min_percent": 80, "letter": "B", "gpa": 3.0},
            {"min_percent": 70, "letter": "C", "gpa": 2.0},
            {"min_percent": 60, "letter": "D", "gpa": 1.0},
            {"min_percent": 0, "letter": "F", "gpa": 0.0},
        ],
        "pass_threshold_percent": 60,
        "teacher_profile": {
            "name": "",
            "school": "",
            "profile_photo_url": None,
        },
    },
    "parent_links": [],
}


def _store_path() -> Path:
    raw = os.environ.get("DATABASE_PATH", "").strip()
    if raw:
        return Path(raw)
    base = Path(__file__).resolve().parent / "data"
    base.mkdir(parents=True, exist_ok=True)
    return base / "store.json"


def ensure_store_file(path: Path) -> None:
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_STORE, f, indent=2)


def load_store() -> dict:
    path = _store_path()
    ensure_store_file(path)
    with _lock:
        with open(path, "r", encoding="utf-8") as f:
            portalocker.lock(f, portalocker.LOCK_SH)
            try:
                data = json.load(f)
            finally:
                portalocker.unlock(f)
    if not isinstance(data, dict):
        return deepcopy(DEFAULT_STORE)
    for key in DEFAULT_STORE:
        if key not in data:
            data[key] = deepcopy(DEFAULT_STORE[key])
    return data


def save_store(data: dict) -> None:
    path = _store_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(data, indent=2, ensure_ascii=False)
    fd, tmp = tempfile.mkstemp(
        dir=str(path.parent), prefix=".store_", suffix=".tmp", text=True
    )
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            portalocker.lock(f, portalocker.LOCK_EX)
            try:
                f.write(serialized)
                f.flush()
                os.fsync(f.fileno())
            finally:
                portalocker.unlock(f)
        os.replace(tmp, path)
    except Exception:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def next_id(items: list, key: str = "id") -> int:
    if not items:
        return 1
    return max(int(x.get(key, 0) or 0) for x in items) + 1
