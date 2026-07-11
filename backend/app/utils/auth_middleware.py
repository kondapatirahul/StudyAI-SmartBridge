from functools import wraps
from flask import request, jsonify
import os


def _verify_firebase_token(token):
    try:
        from firebase_admin import auth
        from app.firebase_config import _init_firebase
        if not _init_firebase():
            return None
        decoded = auth.verify_id_token(token)
        return decoded.get("uid")
    except Exception:
        return None


def _verify_local_token(token):
    import json, base64
    try:
        payload = json.loads(base64.b64decode(token + "==").decode())
        return payload.get("uid")
    except Exception:
        return None


def verify_token(token):
    use_local = os.getenv("USE_LOCAL_STORAGE", "false").lower() == "true"
    if use_local:
        return _verify_local_token(token)
    uid = _verify_firebase_token(token)
    if uid is None:
        uid = _verify_local_token(token)
    return uid


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Missing authorization token"}), 401
        token = auth_header.split(" ", 1)[1]
        uid = verify_token(token)
        if not uid:
            return jsonify({"error": "Invalid or expired token"}), 401
        request.uid = uid
        return f(*args, **kwargs)
    return decorated
