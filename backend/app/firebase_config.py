import os
import json
import uuid
from datetime import datetime

USE_LOCAL = os.getenv("USE_LOCAL_STORAGE", "false").lower() == "true"
LOCAL_PATH = os.getenv("LOCAL_STORAGE_PATH", "./local_data")

_firebase_initialized = False
_db = None
_bucket = None


def _init_firebase():
    global _firebase_initialized, _db, _bucket
    if _firebase_initialized:
        return True
    try:
        import firebase_admin
        from firebase_admin import credentials, firestore, storage
        if not firebase_admin._apps:
            cred_dict = {
                "type": "service_account",
                "project_id": os.getenv("FIREBASE_PROJECT_ID"),
                "private_key_id": os.getenv("FIREBASE_PRIVATE_KEY_ID"),
                "private_key": os.getenv("FIREBASE_PRIVATE_KEY", "").replace("\\n", "\n"),
                "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
                "client_id": os.getenv("FIREBASE_CLIENT_ID"),
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
            if not all([cred_dict["project_id"], cred_dict["private_key"], cred_dict["client_email"]]):
                return False
            cred = credentials.Certificate(cred_dict)
            firebase_admin.initialize_app(cred, {
                "storageBucket": os.getenv("FIREBASE_STORAGE_BUCKET")
            })
        _db = firestore.client()
        _bucket = storage.bucket()
        _firebase_initialized = True
        return True
    except Exception:
        return False


def get_db():
    if USE_LOCAL or not _init_firebase():
        return None
    return _db


def get_bucket():
    if USE_LOCAL or not _init_firebase():
        return None
    return _bucket


def _local_file(collection):
    os.makedirs(LOCAL_PATH, exist_ok=True)
    return os.path.join(LOCAL_PATH, f"{collection}.json")


def _read_local(collection):
    path = _local_file(collection)
    if not os.path.exists(path):
        return {}
    with open(path, "r") as f:
        return json.load(f)


def _write_local(collection, data):
    with open(_local_file(collection), "w") as f:
        json.dump(data, f, indent=2, default=str)


def save_document(collection, doc_id, data):
    data["updated_at"] = datetime.utcnow().isoformat()
    db = get_db()
    if db:
        db.collection(collection).document(doc_id).set(data, merge=True)
    else:
        store = _read_local(collection)
        store[doc_id] = data
        _write_local(collection, store)
    return doc_id


def get_document(collection, doc_id):
    db = get_db()
    if db:
        doc = db.collection(collection).document(doc_id).get()
        return doc.to_dict() if doc.exists else None
    else:
        return _read_local(collection).get(doc_id)


def query_documents(collection, field, op, value):
    db = get_db()
    if db:
        docs = db.collection(collection).where(field, op, value).stream()
        return [{"id": d.id, **d.to_dict()} for d in docs]
    else:
        store = _read_local(collection)
        results = []
        for doc_id, doc in store.items():
            dv = doc.get(field)
            if op == "==" and dv == value:
                results.append({"id": doc_id, **doc})
        return results


def delete_document(collection, doc_id):
    db = get_db()
    if db:
        db.collection(collection).document(doc_id).delete()
    else:
        store = _read_local(collection)
        store.pop(doc_id, None)
        _write_local(collection, store)


def generate_id():
    return str(uuid.uuid4())
