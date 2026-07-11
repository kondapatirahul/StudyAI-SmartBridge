from flask import Blueprint, request, jsonify
from app.utils.helpers import success, error
from app.firebase_config import save_document, get_document, generate_id
import os
import json
import base64
from datetime import datetime

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _make_local_token(uid):
    payload = json.dumps({"uid": uid, "ts": datetime.utcnow().isoformat()})
    return base64.b64encode(payload.encode()).decode().rstrip("=")


@bp.route("/register", methods=["POST"])
def register():
    use_local = os.getenv("USE_LOCAL_STORAGE", "false").lower() == "true"
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    display_name = data.get("display_name", email.split("@")[0])

    if not email or not password:
        return error("Email and password are required")
    if len(password) < 6:
        return error("Password must be at least 6 characters")

    if use_local:
        from app.firebase_config import query_documents
        existing = query_documents("users", "email", "==", email)
        if existing:
            return error("Email already registered")
        uid = generate_id()
        user_doc = {
            "uid": uid, "email": email, "display_name": display_name,
            "password_hash": _hash_password(password),
            "created_at": datetime.utcnow().isoformat(),
        }
        save_document("users", uid, user_doc)
        token = _make_local_token(uid)
        return success({"uid": uid, "email": email, "display_name": display_name, "token": token}, "Registered successfully", 201)

    try:
        from firebase_admin import auth
        from app.firebase_config import _init_firebase
        _init_firebase()
        user = auth.create_user(email=email, password=password, display_name=display_name)
        save_document("users", user.uid, {
            "uid": user.uid, "email": email, "display_name": display_name,
            "created_at": datetime.utcnow().isoformat(),
        })
        return success({"uid": user.uid, "email": email, "display_name": display_name},
                       "Registered successfully. Please login via Firebase Auth.", 201)
    except Exception as e:
        return error(str(e), 400)


@bp.route("/login", methods=["POST"])
def login():
    use_local = os.getenv("USE_LOCAL_STORAGE", "false").lower() == "true"
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return error("Email and password are required")

    if use_local:
        from app.firebase_config import query_documents
        users = query_documents("users", "email", "==", email)
        if not users:
            return error("Invalid credentials", 401)
        user = users[0]
        if not _verify_password(password, user.get("password_hash", "")):
            return error("Invalid credentials", 401)
        token = _make_local_token(user["uid"])
        return success({
            "uid": user["uid"], "email": email,
            "display_name": user.get("display_name", ""),
            "token": token
        })

    return error("Use Firebase client SDK for login when Firebase is enabled", 400)


@bp.route("/profile", methods=["GET"])
def get_profile():
    from app.utils.auth_middleware import require_auth
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return error("Unauthorized", 401)
    from app.utils.auth_middleware import verify_token
    uid = verify_token(auth_header.split(" ", 1)[1])
    if not uid:
        return error("Invalid token", 401)
    user = get_document("users", uid)
    if not user:
        return error("User not found", 404)
    user.pop("password_hash", None)
    return success(user)


@bp.route("/profile", methods=["PUT"])
def update_profile():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return error("Unauthorized", 401)
    from app.utils.auth_middleware import verify_token
    uid = verify_token(auth_header.split(" ", 1)[1])
    if not uid:
        return error("Invalid token", 401)
    data = request.get_json() or {}
    allowed = {k: v for k, v in data.items() if k in ("display_name", "bio", "avatar_url")}
    save_document("users", uid, allowed)
    return success(allowed, "Profile updated")


def _hash_password(password):
    import hashlib
    return hashlib.sha256(password.encode()).hexdigest()


def _verify_password(password, hashed):
    import hashlib
    return hashlib.sha256(password.encode()).hexdigest() == hashed
