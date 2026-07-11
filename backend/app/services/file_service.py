import io
import os


def extract_text_from_pdf(file_bytes):
    import PyPDF2
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def extract_text_from_docx(file_bytes):
    import docx
    doc = docx.Document(io.BytesIO(file_bytes))
    return "\n".join(p.text for p in doc.paragraphs)


def extract_text_from_txt(file_bytes):
    return file_bytes.decode("utf-8", errors="ignore")


def extract_text(file_bytes, filename):
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_bytes)
    elif ext == ".txt":
        return extract_text_from_txt(file_bytes)
    raise ValueError(f"Unsupported file type: {ext}")


def store_file_local(file_bytes, filename, material_id):
    upload_dir = os.path.join(os.getenv("LOCAL_STORAGE_PATH", "./local_data"), "files")
    os.makedirs(upload_dir, exist_ok=True)
    path = os.path.join(upload_dir, f"{material_id}_{filename}")
    with open(path, "wb") as f:
        f.write(file_bytes)
    return path


def store_file_firebase(file_bytes, filename, material_id):
    from app.firebase_config import get_bucket
    bucket = get_bucket()
    if not bucket:
        return store_file_local(file_bytes, filename, material_id)
    blob = bucket.blob(f"materials/{material_id}/{filename}")
    blob.upload_from_string(file_bytes, content_type="application/octet-stream")
    blob.make_public()
    return blob.public_url


def store_file(file_bytes, filename, material_id):
    use_local = os.getenv("USE_LOCAL_STORAGE", "false").lower() == "true"
    if use_local:
        return store_file_local(file_bytes, filename, material_id)
    return store_file_firebase(file_bytes, filename, material_id)
