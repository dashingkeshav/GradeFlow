"""GradeFlow Flask API + optional static SPA."""

from __future__ import annotations

import os
import smtplib
import ssl
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    create_refresh_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
)
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

from grading import calculate_grade, normalize_settings
from prediction import predict_next_mark
from storage import load_store, next_id, save_store
import secrets
import string

def generate_security_key(length=12):
    chars = string.ascii_uppercase + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))

BASE_DIR = Path(__file__).resolve().parent


def create_app() -> Flask:
    # Do not mount Flask's default root static handler (static_url_path="") — it steals
    # SPA paths like /login. We serve the Vite build explicitly below.
    app = Flask(
        __name__,
        template_folder=str(BASE_DIR / "templates"),
        static_folder=None,
    )

    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-change-me")
    app.config["JWT_SECRET_KEY"] = os.environ.get(
        "JWT_SECRET_KEY", app.config["SECRET_KEY"]
    )
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = False  # simplify dev; set timedelta in prod
    app.config["JWT_REFRESH_TOKEN_EXPIRES"] = False

    jwt = JWTManager(app)

    origins = os.environ.get("CORS_ORIGINS", "http://127.0.0.1:5173,http://localhost:5173")
    CORS(
        app,
        resources={r"/api/*": {"origins": [o.strip() for o in origins.split(",") if o.strip()]}},
        supports_credentials=True,
    )

    upload_dir = BASE_DIR / "uploads"
    upload_dir.mkdir(parents=True, exist_ok=True)

    def _user_by_id(store, uid: int):
        for u in store.get("users", []):
            if int(u.get("id", 0)) == uid:
                return u
        return None

    def _user_by_security_key(store, key: str):
        if not key: return None
        for u in store.get("users", []):
            if u.get("security_key") == key:
                return u
        return None

    def _claims():
        return get_jwt() or {}

    def _role() -> str:
        return _claims().get("role", "")

    def _teacher_scope_ids(uid: int, store: dict) -> set[int]:
        """Class ids owned by this teacher user."""
        return {
            int(c["id"])
            for c in store.get("classes", [])
            if int(c.get("teacher_id", 0)) == uid
        }

    def _parent_student_ids(parent_uid: int, store: dict) -> set[int]:
        out = set()
        for link in store.get("parent_links", []):
            if int(link.get("parent_user_id", 0)) == parent_uid:
                out.add(int(link.get("student_id", 0)))
        return out

    def _student_user_record_id(uid: int, store: dict) -> int | None:
        """Find the ID of the student record linked to this student user."""
        for s in store.get("students", []):
            if int(s.get("user_id", 0)) == uid:
                return int(s["id"])
        return None

    def _can_access_student(uid: int, role: str, student_id: int, store: dict) -> bool:
        st = next((s for s in store.get("students", []) if int(s["id"]) == student_id), None)
        if not st:
            return False
        if role == "teacher":
            return int(st.get("teacher_id", 0)) == uid
        if role == "parent":
            return student_id in _parent_student_ids(uid, store)
        if role == "student":
            return _student_user_record_id(uid, store) == student_id
        return False

    @app.route("/api/health")
    def health():
        return jsonify({"ok": True, "service": "gradeflow-api"})

    @app.post("/api/auth/register")
    def register():
        data = request.get_json(silent=True) or {}
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        name = (data.get("name") or "").strip()
        role = (data.get("role") or "teacher").strip().lower()
        if role not in ("teacher", "parent", "student"):
            return jsonify({"error": "Invalid role"}), 400
        if not email or not password:
            return jsonify({"error": "Email and password required"}), 400
        store = load_store()
        users = store.setdefault("users", [])
        if any((u.get("email") or "").lower() == email for u in users):
            return jsonify({"error": "Email already registered"}), 409
        uid = next_id(users)
        users.append(
            {
                "id": uid,
                "email": email,
                "password_hash": generate_password_hash(password),
                "role": role,
                "name": name or email.split("@")[0],
                "school": "",
                "profile_photo_url": None,
                "security_key": generate_security_key()
            }
        )
        save_store(store)
        claims = {"role": role, "email": email}
        access = create_access_token(identity=str(uid), additional_claims=claims)
        refresh = create_refresh_token(identity=str(uid), additional_claims=claims)
        return jsonify(
            {
                "access_token": access,
                "refresh_token": refresh,
                "user": {"id": uid, "email": email, "role": role, "name": users[-1]["name"], "security_key": users[-1]["security_key"]},
            }
        ), 201

    @app.post("/api/auth/login")
    def login():
        data = request.get_json(silent=True) or {}
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        store = load_store()
        user = next(
            (u for u in store.get("users", []) if (u.get("email") or "").lower() == email),
            None,
        )
        if not user or not check_password_hash(user.get("password_hash", ""), password):
            return jsonify({"error": "Invalid credentials"}), 401
        if not user.get("security_key"):
            user["security_key"] = generate_security_key()
            save_store(store)
            
        role = user.get("role", "teacher")
        claims = {"role": role, "email": user.get("email")}
        access = create_access_token(identity=str(user["id"]), additional_claims=claims)
        refresh = create_refresh_token(identity=str(user["id"]), additional_claims=claims)
        return jsonify(
            {
                "access_token": access,
                "refresh_token": refresh,
                "user": {
                    "id": user["id"],
                    "email": user["email"],
                    "role": role,
                    "name": user.get("name"),
                    "security_key": user.get("security_key")
                },
            }
        )

    @app.post("/api/auth/refresh")
    @jwt_required(refresh=True)
    def refresh():
        uid = int(get_jwt_identity())
        store = load_store()
        user = _user_by_id(store, uid)
        if not user:
            return jsonify({"error": "User not found"}), 404
        role = user.get("role", "teacher")
        claims = {"role": role, "email": user.get("email")}
        access = create_access_token(identity=str(uid), additional_claims=claims)
        return jsonify({"access_token": access})

    @app.get("/api/me")
    @jwt_required()
    def me():
        uid = int(get_jwt_identity())
        store = load_store()
        user = _user_by_id(store, uid)
        if not user:
            return jsonify({"error": "Not found"}), 404
            
        if not user.get("security_key"):
            user["security_key"] = generate_security_key()
            save_store(store)
            
        return jsonify(
            {
                "id": user["id"],
                "email": user["email"],
                "role": user.get("role"),
                "name": user.get("name"),
                "school": user.get("school"),
                "profile_photo_url": user.get("profile_photo_url"),
                "security_key": user.get("security_key")
            }
        )

    @app.get("/api/settings")
    @jwt_required()
    def get_settings():
        uid = int(get_jwt_identity())
        role = _role()
        if role not in ("teacher", "parent", "student"):
            return jsonify({"error": "Forbidden"}), 403
        store = load_store()
        settings = normalize_settings(store.get("settings") or {})
        tp = settings.get("teacher_profile") or {}
        if role == "teacher":
            u = _user_by_id(store, uid)
            if u:
                tp = {
                    "name": u.get("name") or tp.get("name"),
                    "school": u.get("school") or tp.get("school"),
                    "profile_photo_url": u.get("profile_photo_url") or tp.get("profile_photo_url"),
                }
        return jsonify(
            {
                "grading_scale": settings["grading_scale"],
                "pass_threshold_percent": settings["pass_threshold_percent"],
                "teacher_profile": tp,
                "parent_portal_key": settings.get("parent_portal_key", "1234"),
                "student_portal_key": settings.get("student_portal_key", "1234"),
            }
        )

    @app.put("/api/settings")
    @jwt_required()
    def put_settings():
        uid = int(get_jwt_identity())
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        data = request.get_json(silent=True) or {}
        store = load_store()
        settings = store.setdefault("settings", {})
        if "grading_scale" in data:
            settings["grading_scale"] = data["grading_scale"]
        if "pass_threshold_percent" in data:
            settings["pass_threshold_percent"] = float(data["pass_threshold_percent"])
        if "parent_portal_key" in data:
            settings["parent_portal_key"] = str(data["parent_portal_key"])
        if "student_portal_key" in data:
            settings["student_portal_key"] = str(data["student_portal_key"])
        if "teacher_profile" in data:
            tp = data["teacher_profile"] or {}
            settings.setdefault("teacher_profile", {})
            for k in ("name", "school", "profile_photo_url"):
                if k in tp:
                    settings["teacher_profile"][k] = tp[k]
            u = _user_by_id(store, uid)
            if u:
                if "name" in tp:
                    u["name"] = tp["name"]
                if "school" in tp:
                    u["school"] = tp["school"]
                if "profile_photo_url" in tp:
                    u["profile_photo_url"] = tp["profile_photo_url"]
        save_store(store)
        return jsonify({"ok": True, "settings": normalize_settings(store["settings"])})

    @app.post("/api/settings/import")
    @jwt_required()
    def import_store():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        data = request.get_json(silent=True) or {}
        incoming = data.get("store")
        if not isinstance(incoming, dict):
            return jsonify({"error": "Expected { store: {...} }"}), 400
        for key in ("version", "users", "classes", "students", "grade_records", "settings", "parent_links"):
            if key not in incoming:
                return jsonify({"error": f"Missing key: {key}"}), 400
        save_store(incoming)
        return jsonify({"ok": True})

    @app.get("/api/settings/export")
    @jwt_required()
    def export_store():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        return jsonify(load_store())

    @app.post("/api/uploads/profile")
    @jwt_required()
    def upload_profile():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        if "file" not in request.files:
            return jsonify({"error": "file required"}), 400
        f = request.files["file"]
        if not f.filename:
            return jsonify({"error": "empty filename"}), 400
        name = secure_filename(f.filename)
        ext = Path(name).suffix.lower()
        if ext not in (".png", ".jpg", ".jpeg", ".webp", ".gif"):
            return jsonify({"error": "Unsupported type"}), 400
        uid = int(get_jwt_identity())
        dest = upload_dir / f"profile_{uid}{ext}"
        f.save(dest)
        url = f"/api/uploads/file/{dest.name}"
        store = load_store()
        u = _user_by_id(store, uid)
        if u:
            u["profile_photo_url"] = url
        store.setdefault("settings", {}).setdefault("teacher_profile", {})
        store["settings"]["teacher_profile"]["profile_photo_url"] = url
        save_store(store)
        return jsonify({"profile_photo_url": url})

    @app.get("/api/uploads/file/<path:fname>")
    def uploaded_file(fname):
        safe = secure_filename(fname)
        return send_from_directory(upload_dir, safe)

    spa_root = BASE_DIR / "static"

    @app.get("/assets/<path:asset_path>")
    def spa_assets(asset_path):
        """Serve Vite-built chunks under /assets/."""
        if not spa_root.is_dir():
            return jsonify({"error": "static build missing"}), 404
        directory = spa_root / "assets"
        if not directory.is_dir():
            return jsonify({"error": "assets missing"}), 404
        return send_from_directory(directory, asset_path)

    @app.get("/api/classes")
    @jwt_required()
    def list_classes():
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        classes = store.get("classes", [])
        if role == "teacher":
            classes = [c for c in classes if int(c.get("teacher_id", 0)) == uid]
        elif role == "parent":
            sid_set = _parent_student_ids(uid, store)
            st_classes = {
                int(s.get("class_id", 0))
                for s in store.get("students", [])
                if int(s.get("id", 0)) in sid_set
            }
            classes = [c for c in classes if int(c.get("id", 0)) in st_classes]
        elif role == "student":
            sid = _student_user_record_id(uid, store)
            st = next((s for s in store.get("students", []) if int(s.get("id", 0)) == sid), None)
            if st:
                cid = int(st.get("class_id", 0))
                classes = [c for c in classes if int(c.get("id", 0)) == cid]
            else:
                classes = []
        return jsonify(classes)

    @app.post("/api/classes")
    @jwt_required()
    def create_class():
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        name = (data.get("name") or "").strip()
        if not name:
            return jsonify({"error": "name required"}), 400
        store = load_store()
        classes = store.setdefault("classes", [])
        cid = next_id(classes)
        row = {
            "id": cid,
            "name": name,
            "section": (data.get("section") or "").strip(),
            "teacher_id": uid,
        }
        classes.append(row)
        save_store(store)
        return jsonify(row), 201

    @app.put("/api/classes/<int:class_id>")
    @jwt_required()
    def update_class(class_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        for c in store.get("classes", []):
            if int(c["id"]) == class_id and int(c.get("teacher_id", 0)) == uid:
                data = request.get_json(silent=True) or {}
                if "name" in data:
                    c["name"] = (data.get("name") or "").strip() or c["name"]
                if "section" in data:
                    c["section"] = (data.get("section") or "").strip()
                save_store(store)
                return jsonify(c)
        return jsonify({"error": "Not found"}), 404

    @app.delete("/api/classes/<int:class_id>")
    @jwt_required()
    def delete_class(class_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        classes = store.get("classes", [])
        if not any(int(c["id"]) == class_id and int(c.get("teacher_id", 0)) == uid for c in classes):
            return jsonify({"error": "Not found"}), 404
        store["classes"] = [c for c in classes if int(c["id"]) != class_id]
        store["students"] = [s for s in store.get("students", []) if int(s.get("class_id", 0)) != class_id]
        store["grade_records"] = [
            g for g in store.get("grade_records", []) if int(g.get("class_id", 0)) != class_id
        ]
        save_store(store)
        return jsonify({"ok": True})

    @app.get("/api/students")
    @jwt_required()
    def list_students():
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        students = store.get("students", [])
        if role == "teacher":
            students = [s for s in students if int(s.get("teacher_id", 0)) == uid]
        elif role == "parent":
            allowed = _parent_student_ids(uid, store)
            students = [s for s in students if int(s.get("id", 0)) in allowed]
        elif role == "student":
            sid = _student_user_record_id(uid, store)
            students = [s for s in students if int(s.get("id", 0)) == sid]
        return jsonify(students)

    @app.post("/api/students")
    @jwt_required()
    def create_student():
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        name = (data.get("name") or "").strip()
        class_id = int(data.get("class_id") or 0)
        if not name or not class_id:
            return jsonify({"error": "name and class_id required"}), 400
        store = load_store()
        cls = next(
            (
                c
                for c in store.get("classes", [])
                if int(c["id"]) == class_id and int(c.get("teacher_id", 0)) == uid
            ),
            None,
        )
        if not cls:
            return jsonify({"error": "Invalid class"}), 400
        students = store.setdefault("students", [])
        sid = next_id(students)
        row = {
            "id": sid,
            "name": name,
            "class_id": class_id,
            "teacher_id": uid,
            "is_hidden": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        students.append(row)
        save_store(store)
        return jsonify(row), 201

    @app.get("/api/students/<int:student_id>")
    @jwt_required()
    def get_student(student_id: int):
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        if not _can_access_student(uid, role, student_id, store):
            return jsonify({"error": "Not found"}), 404
        st = next(s for s in store["students"] if int(s["id"]) == student_id)
        records = [g for g in store.get("grade_records", []) if int(g.get("student_id", 0)) == student_id]
        return jsonify({"student": st, "grade_records": records})

    @app.put("/api/students/<int:student_id>")
    @jwt_required()
    def update_student(student_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        st = next(
            (
                s
                for s in store.get("students", [])
                if int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid
            ),
            None,
        )
        if not st:
            return jsonify({"error": "Not found"}), 404
        data = request.get_json(silent=True) or {}
        if "name" in data:
            st["name"] = (data.get("name") or "").strip() or st["name"]
        if "class_id" in data:
            cid = int(data["class_id"])
            cls = next(
                (
                    c
                    for c in store.get("classes", [])
                    if int(c["id"]) == cid and int(c.get("teacher_id", 0)) == uid
                ),
                None,
            )
            if not cls:
                return jsonify({"error": "Invalid class"}), 400
            st["class_id"] = cid
        save_store(store)
        return jsonify(st)

    @app.delete("/api/students/<int:student_id>")
    @jwt_required()
    def delete_student(student_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        st = next(
            (
                s
                for s in store.get("students", [])
                if int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid
            ),
            None,
        )
        if not st:
            return jsonify({"error": "Not found"}), 404
        
        # Soft delete: just hide it
        st["is_hidden"] = True
        save_store(store)
        return jsonify({"ok": True, "hidden": True})

    @app.post("/api/students/<int:student_id>/toggle-visibility")
    @jwt_required()
    def toggle_student_visibility(student_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        st = next(
            (
                s
                for s in store.get("students", [])
                if int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid
            ),
            None,
        )
        if not st:
            return jsonify({"error": "Not found"}), 404
        
        st["is_hidden"] = not st.get("is_hidden", False)
        save_store(store)
        return jsonify({"ok": True, "is_hidden": st["is_hidden"]})

    @app.post("/api/students/<int:student_id>/delete-permanent")
    @jwt_required()
    def hard_delete_student(student_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        before = len(store.get("students", []))
        store["students"] = [
            s
            for s in store.get("students", [])
            if not (int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid)
        ]
        if len(store["students"]) == before:
            return jsonify({"error": "Not found"}), 404
        
        # Also clean up records and links
        store["grade_records"] = [
            g for g in store.get("grade_records", []) if int(g.get("student_id", 0)) != student_id
        ]
        store["parent_links"] = [
            l for l in store.get("parent_links", []) if int(l.get("student_id", 0)) != student_id
        ]
        save_store(store)
        return jsonify({"ok": True})

    @app.get("/api/students/<int:student_id>/prediction")
    @jwt_required()
    def student_prediction(student_id: int):
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        if not _can_access_student(uid, role, student_id, store):
            return jsonify({"error": "Not found"}), 404
        subject = (request.args.get("subject") or "").strip()
        records = [
            g
            for g in store.get("grade_records", [])
            if int(g.get("student_id", 0)) == student_id
            and (not subject or (g.get("subject") or "") == subject)
        ]
        if subject:
            sub_recs = [g for g in records if (g.get("subject") or "") == subject]
        else:
            sub_recs = records
        pred = predict_next_mark(sub_recs)
        return jsonify(pred)

    @app.post("/api/students/<int:student_id>/email-report")
    @jwt_required()
    def email_report(student_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        if not _can_access_student(uid, "teacher", student_id, store):
            return jsonify({"error": "Not found"}), 404
        data = request.get_json(silent=True) or {}
        to_addr = (data.get("to") or "").strip()
        if not to_addr:
            return jsonify({"error": "to (email) required"}), 400
        smtp_host = os.environ.get("SMTP_HOST", "").strip()
        if not smtp_host:
            return jsonify({"error": "SMTP not configured on server"}), 501
        st = next(s for s in store["students"] if int(s["id"]) == student_id)
        records = sorted(
            [g for g in store.get("grade_records", []) if int(g.get("student_id", 0)) == student_id],
            key=lambda g: g.get("date") or "",
        )
        school = (store.get("settings", {}).get("teacher_profile") or {}).get("school") or "School"
        from flask import render_template

        html = render_template(
            "report_card.html",
            student=st,
            records=records,
            school=school,
        )
        port = int(os.environ.get("SMTP_PORT", "587"))
        mail_from = os.environ.get("MAIL_FROM", "").strip() or os.environ.get("SMTP_USER", "")
        user = os.environ.get("SMTP_USER", "")
        password = os.environ.get("SMTP_PASSWORD", "")
        msg = EmailMessage()
        msg["Subject"] = f"Report card — {st.get('name')}"
        msg["From"] = mail_from
        msg["To"] = to_addr
        msg.set_content("Your mail client does not support HTML.")
        msg.add_alternative(html, subtype="html")
        try:
            context = ssl.create_default_context()
            with smtplib.SMTP(smtp_host, port, timeout=30) as server:
                if os.environ.get("SMTP_TLS", "1") == "1":
                    server.starttls(context=context)
                if user:
                    server.login(user, password)
                server.send_message(msg)
        except Exception as exc:  # noqa: BLE001
            return jsonify({"error": str(exc)}), 500
        return jsonify({"ok": True})

    @app.get("/api/grade-records")
    @jwt_required()
    def list_grade_records():
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        records = list(store.get("grade_records", []))
        if role == "teacher":
            records = [g for g in records if int(g.get("teacher_id", 0)) == uid]
        elif role == "parent":
            allowed = _parent_student_ids(uid, store)
            records = [g for g in records if int(g.get("student_id", 0)) in allowed]
        elif role == "student":
            sid = _student_user_record_id(uid, store)
            records = [g for g in records if int(g.get("student_id", 0)) == sid]
        class_id = request.args.get("class_id", type=int)
        student_id = request.args.get("student_id", type=int)
        show_hidden = request.args.get("show_hidden", "0") == "1"

        student_map = {int(s["id"]): s for s in store.get("students", [])}
        
        if not show_hidden:
            records = [g for g in records if not student_map.get(int(g.get("student_id", 0)), {}).get("is_hidden")]

        if class_id:
            records = [g for g in records if int(g.get("class_id", 0)) == class_id]
        if student_id:
            records = [g for g in records if int(g.get("student_id", 0)) == student_id]
        student_map = {int(s["id"]): s for s in store.get("students", [])}
        out = []
        for g in sorted(records, key=lambda x: int(x.get("id", 0))):
            sid = int(g.get("student_id", 0))
            st = student_map.get(sid, {})
            row = {**g, "student_name": st.get("name")}
            out.append(row)
        return jsonify(out)

    @app.post("/api/grade-records")
    @jwt_required()
    def create_grade_record():
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        student_id = int(data.get("student_id") or 0)
        subject = (data.get("subject") or "").strip()
        marks = float(data.get("marks") or 0)
        total = float(data.get("total") or 100)
        date = (data.get("date") or datetime.now(timezone.utc).date().isoformat()).strip()
        if not student_id or not subject:
            return jsonify({"error": "student_id and subject required"}), 400
        store = load_store()
        st = next(
            (
                s
                for s in store.get("students", [])
                if int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid
            ),
            None,
        )
        if not st:
            return jsonify({"error": "Invalid student"}), 400
        settings = normalize_settings(store.get("settings") or {})
        letter, gpa, status, pct = calculate_grade(marks, total, settings)
        gr = store.setdefault("grade_records", [])
        rid = next_id(gr)
        row = {
            "id": rid,
            "student_id": student_id,
            "subject": subject,
            "marks": marks,
            "total": total,
            "grade": letter,
            "gpa": gpa,
            "status": status,
            "date": date,
            "class_id": int(st.get("class_id") or 0),
            "teacher_id": uid,
        }
        gr.append(row)
        save_store(store)
        row["student_name"] = st.get("name")
        return jsonify(row), 201

    @app.put("/api/grade-records/<int:record_id>")
    @jwt_required()
    def update_grade_record(record_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        for g in store.get("grade_records", []):
            if int(g["id"]) == record_id and int(g.get("teacher_id", 0)) == uid:
                data = request.get_json(silent=True) or {}
                for key in ("subject", "date"):
                    if key in data:
                        g[key] = data[key]
                if "marks" in data or "total" in data:
                    marks = float(data.get("marks", g.get("marks")))
                    total = float(data.get("total", g.get("total")))
                    settings = normalize_settings(store.get("settings") or {})
                    letter, gpa, status, _pct = calculate_grade(marks, total, settings)
                    g["marks"] = marks
                    g["total"] = total
                    g["grade"] = letter
                    g["gpa"] = gpa
                    g["status"] = status
                save_store(store)
                st = next(
                    (s for s in store.get("students", []) if int(s["id"]) == int(g["student_id"])),
                    {},
                )
                out = {**g, "student_name": st.get("name")}
                return jsonify(out)
        return jsonify({"error": "Not found"}), 404

    @app.delete("/api/grade-records/<int:record_id>")
    @jwt_required()
    def delete_grade_record(record_id: int):
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        before = len(store.get("grade_records", []))
        store["grade_records"] = [
            g
            for g in store.get("grade_records", [])
            if not (int(g["id"]) == record_id and int(g.get("teacher_id", 0)) == uid)
        ]
        if len(store["grade_records"]) == before:
            return jsonify({"error": "Not found"}), 404
        save_store(store)
        return jsonify({"ok": True})

    @app.get("/api/users/parents")
    @jwt_required()
    def list_parents():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        store = load_store()
        parents = [
            {"id": u["id"], "name": u.get("name", ""), "email": u.get("email", ""), "security_key": u.get("security_key")}
            for u in store.get("users", [])
            if u.get("role") == "parent"
        ]
        return jsonify(parents)

    @app.get("/api/users/students")
    @jwt_required()
    def list_students_users():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        store = load_store()
        students = [
            {"id": u["id"], "name": u.get("name", ""), "email": u.get("email", ""), "security_key": u.get("security_key")}
            for u in store.get("users", [])
            if u.get("role") == "student"
        ]
        return jsonify(students)

    @app.post("/api/student-user-links")
    @jwt_required()
    def add_student_user_link():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        uid = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        security_key = (data.get("security_key") or "").strip()
        student_id = int(data.get("student_id") or 0)
        if not security_key or not student_id:
            return jsonify({"error": "security_key and student_id required"}), 400
        store = load_store()
        u_student = _user_by_security_key(store, security_key)
        if not u_student or u_student.get("role") != "student":
            return jsonify({"error": "Invalid student security key"}), 400
        st = next((s for s in store.get("students", []) if int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid), None)
        if not st:
            return jsonify({"error": "Invalid student record"}), 400
        st["user_id"] = u_student["id"]
        save_store(store)
        return jsonify({"ok": True}), 201

    @app.post("/api/parent-links")
    @jwt_required()
    def add_parent_link():
        if _role() != "teacher":
            return jsonify({"error": "Teachers only"}), 403
        uid = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        security_key = (data.get("security_key") or "").strip()
        student_id = int(data.get("student_id") or 0)
        if not security_key or not student_id:
            return jsonify({"error": "security_key and student_id required"}), 400
        store = load_store()
        parent = _user_by_security_key(store, security_key)
        if not parent or parent.get("role") != "parent":
            return jsonify({"error": "Invalid parent security key"}), 400
        st = next(
            (
                s
                for s in store.get("students", [])
                if int(s["id"]) == student_id and int(s.get("teacher_id", 0)) == uid
            ),
            None,
        )
        if not st:
            return jsonify({"error": "Invalid student"}), 400
        links = store.setdefault("parent_links", [])
        if any(
            int(l.get("parent_user_id", 0)) == parent["id"]
            and int(l.get("student_id", 0)) == student_id
            for l in links
        ):
            return jsonify({"ok": True, "message": "Already linked"})
        links.append({"parent_user_id": parent["id"], "student_id": student_id})
        save_store(store)
        return jsonify({"ok": True}), 201

    @app.get("/api/parent/summary")
    @jwt_required()
    def parent_summary():
        if _role() != "parent":
            return jsonify({"error": "Parents only"}), 403
        uid = int(get_jwt_identity())
        store = load_store()
        sids = _parent_student_ids(uid, store)
        students = [s for s in store.get("students", []) if int(s["id"]) in sids]
        records = [g for g in store.get("grade_records", []) if int(g.get("student_id", 0)) in sids]
        return jsonify({"students": students, "grade_records": records})

    @app.get("/api/student/summary")
    @jwt_required()
    def student_summary():
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        
        sid = None
        if role == "student":
            sid = _student_user_record_id(uid, store)
        elif role == "teacher":
            # For teacher preview, just pick the first student
            if store.get("students"):
                sid = int(store["students"][0]["id"])
        elif role == "parent":
            sids = _parent_student_ids(uid, store)
            if sids:
                sid = list(sids)[0]
                
        if not sid:
            return jsonify({"error": "No linked student found"}), 404
            
        st = next((s for s in store.get("students", []) if int(s["id"]) == sid), None)
        if not st:
             return jsonify({"error": "Student record not found"}), 404

        records = [g for g in store.get("grade_records", []) if int(g.get("student_id", 0)) == sid]
        return jsonify({"student": st, "grade_records": records})

    @app.get("/api/analytics/predictive")
    @jwt_required()
    def predictive_analytics():
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        records = list(store.get("grade_records", []))
        if role == "teacher":
            records = [g for g in records if int(g.get("teacher_id", 0)) == uid]
        elif role == "parent":
            allowed = _parent_student_ids(uid, store)
            records = [g for g in records if int(g.get("student_id", 0)) in allowed]
            
        import collections
        monthly = collections.defaultdict(list)
        for r in records:
             d = r.get("date", "")
             if d:
                 month_key = d[5:7] 
                 m = float(r.get("marks") or 0)
                 t = float(r.get("total") or 100) or 100
                 pct = (m/t)*100
                 monthly[month_key].append(pct)
                 
        months = ["08", "09", "10", "11", "12", "01", "02", "03", "04", "05"]
        month_names = {"08":"Aug", "09":"Sep", "10":"Oct", "11":"Nov", "12":"Dec", "01":"Jan", "02":"Feb", "03":"Mar", "04":"Apr", "05":"May"}
        
        pred = predict_next_mark(records)
        pred_pct = pred.get("predicted_percent", 85.0)

        chart_data = []
        for m in months:
             if m in monthly:
                 avg = sum(monthly[m]) / len(monthly[m])
                 chart_data.append({"month": month_names.get(m, m), "actual": round(avg, 1), "predicted": round(avg + (pred_pct - avg)*0.1, 1)})
             else:
                 chart_data.append({"month": month_names.get(m, m), "actual": None, "predicted": round(pred_pct, 1)})

        return jsonify({
            "chart_data": chart_data,
            "predicted_percent": pred_pct,
            "narrative": pred.get("narrative", "")
        })

    @app.post("/api/ai/chat")
    @jwt_required()
    def ai_chat():
        import json
        import urllib.request
        
        data = request.get_json(silent=True) or {}
        message = data.get("message", "").strip()
        if not message:
            return jsonify({"error": "Message required"}), 400
            
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not api_key:
            return jsonify({"reply": "I am the GradeFlow AI! However, it looks like the `GEMINI_API_KEY` is not set in your backend `.env` file yet. Please add your key to enable real smart responses."})
            
        uid = int(get_jwt_identity())
        store = load_store()
        records = [g for g in store.get("grade_records", []) if int(g.get("teacher_id", 0)) == uid]
        students = [s for s in store.get("students", []) if int(s.get("teacher_id", 0)) == uid]
        
        st_names = [s.get("name") for s in students]
        context = f"You are GradeFlow AI. The teacher has {len(students)} students: {', '.join(st_names)[:200]}. They have {len(records)} grade records overall. "
        sys_prompt = "Keep answers concise, helpful, and professional."
        
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
        payload = {
            "system_instruction": {"parts": {"text": context + sys_prompt}},
            "contents": [{"parts": [{"text": message}]}]
        }
        
        req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=15) as response:
                result = json.loads(response.read().decode("utf-8"))
                text = result.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "I'm sorry, I couldn't generate a response.")
                return jsonify({"reply": text})
        except Exception as e:
            return jsonify({"reply": f"AI service error: {str(e)}. Make sure your GEMINI_API_KEY is valid!"})

    @app.get("/api/events")
    @jwt_required()
    def list_events():
        uid = int(get_jwt_identity())
        store = load_store()
        events = [e for e in store.get("events", []) if int(e.get("teacher_id", 0)) == uid]
        return jsonify(events)

    @app.post("/api/events")
    @jwt_required()
    def create_event():
        if _role() != "teacher":
            return jsonify({"error": "Forbidden"}), 403
        uid = int(get_jwt_identity())
        data = request.get_json(silent=True) or {}
        title = (data.get("title") or "").strip()
        date_str = (data.get("date") or "").strip()
        time_str = (data.get("time") or "").strip()
        evt_type = (data.get("type") or "event").strip()
        location = (data.get("location") or "").strip()
        if not title or not date_str:
            return jsonify({"error": "title and date required"}), 400
        store = load_store()
        events = store.setdefault("events", [])
        eid = next_id(events)
        row = {
            "id": eid,
            "title": title,
            "date": date_str,
            "time": time_str,
            "type": evt_type,
            "location": location,
            "teacher_id": uid
        }
        events.append(row)
        save_store(store)
        return jsonify(row), 201

    @app.get("/api/analytics")
    @jwt_required()
    def analytics():
        uid = int(get_jwt_identity())
        role = _role()
        store = load_store()
        records = list(store.get("grade_records", []))
        students = list(store.get("students", []))
        show_hidden = request.args.get("show_hidden", "0") == "1"

        if not show_hidden:
            hidden_ids = {int(s["id"]) for s in students if s.get("is_hidden")}
            students = [s for s in students if not s.get("is_hidden")]
            records = [g for g in records if int(g.get("student_id", 0)) not in hidden_ids]

        if role == "teacher":
            records = [g for g in records if int(g.get("teacher_id", 0)) == uid]
            students = [s for s in students if int(s.get("teacher_id", 0)) == uid]
        elif role == "parent":
            allowed = _parent_student_ids(uid, store)
            records = [g for g in records if int(g.get("student_id", 0)) in allowed]
            students = [s for s in students if int(s.get("id", 0)) in allowed]
        elif role == "student":
            sid = _student_user_record_id(uid, store)
            records = [g for g in records if int(g.get("student_id", 0)) == sid]
            students = [s for s in students if int(s.get("id", 0)) == sid]
        if not records:
            return jsonify(
                {
                    "avg_gpa": 0.0,
                    "pass_rate": 0.0,
                    "grade_distribution": {},
                    "subject_averages": {},
                    "top_performers": [],
                    "bottom_performers": [],
                    "gpa_trend": [],
                }
            )
        gpas = [float(g.get("gpa") or 0) for g in records]
        avg_gpa = sum(gpas) / len(gpas) if gpas else 0.0
        passed = sum(1 for g in records if g.get("status") == "Pass")
        pass_rate = (passed / len(records)) * 100.0 if records else 0.0
        dist = {}
        for g in records:
            letter = g.get("grade") or "F"
            dist[letter] = dist.get(letter, 0) + 1
        subj = {}
        for g in records:
            sub = g.get("subject") or "Unknown"
            total = float(g.get("total") or 100) or 100.0
            pct = (float(g.get("marks") or 0) / total) * 100.0 if total else 0.0
            if sub not in subj:
                subj[sub] = []
            subj[sub].append(pct)
        subject_averages = {k: round(sum(v) / len(v), 2) for k, v in subj.items()}
        by_student: dict[int, list[float]] = {}
        for g in records:
            sid = int(g.get("student_id", 0))
            by_student.setdefault(sid, []).append(float(g.get("gpa") or 0))
        agg = []
        for sid, gs in by_student.items():
            st = next((s for s in students if int(s["id"]) == sid), None)
            if not st:
                continue
            agg.append(
                {
                    "student_id": sid,
                    "name": st.get("name"),
                    "avg_gpa": round(sum(gs) / len(gs), 3),
                }
            )
        agg_sorted = sorted(agg, key=lambda x: x["avg_gpa"], reverse=True)
        top = agg_sorted[:5]
        bottom = sorted(agg, key=lambda x: x["avg_gpa"])[:5]
        trend_map: dict[str, list[tuple[str, float]]] = {}
        for g in records:
            d = g.get("date") or ""
            trend_map.setdefault(d, []).append(float(g.get("gpa") or 0))
        gpa_trend = [
            {"date": d, "avg_gpa": round(sum(v) / len(v), 3)}
            for d, v in sorted(trend_map.items(), key=lambda x: x[0])
        ]
        return jsonify(
            {
                "avg_gpa": round(avg_gpa, 3),
                "pass_rate": round(pass_rate, 2),
                "grade_distribution": dist,
                "subject_averages": subject_averages,
                "top_performers": top,
                "bottom_performers": bottom,
                "gpa_trend": gpa_trend,
            }
        )

    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def spa(path: str):
        if path.startswith("api"):
            return jsonify({"error": "not found"}), 404
        if not spa_root.is_dir():
            return jsonify(
                {
                    "message": "GradeFlow API",
                    "hint": "Build the frontend to backend/static or run Vite dev server.",
                }
            )
        if path:
            candidate = (spa_root / path).resolve()
            try:
                candidate.relative_to(spa_root.resolve())
            except ValueError:
                return jsonify({"error": "invalid path"}), 400
            if candidate.is_file():
                return send_from_directory(spa_root, path)
        index = spa_root / "index.html"
        if index.is_file():
            return send_from_directory(spa_root, "index.html")
        return jsonify({"message": "GradeFlow API — static build not found"}), 404

    return app


app = create_app()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    debug = os.environ.get("FLASK_DEBUG", "1") == "1"
    # Reloader spawns a child process on Windows and can break E2E / process supervisors.
    app.run(host="0.0.0.0", port=port, debug=debug, use_reloader=False)
