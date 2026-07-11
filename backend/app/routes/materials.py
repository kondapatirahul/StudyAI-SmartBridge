from flask import Blueprint, request
from app.utils.auth_middleware import require_auth
from app.utils.helpers import success, error, validate_required
from app.firebase_config import save_document, get_document, query_documents, generate_id
from app.services.ai_service import summarize_content, generate_flashcards
from app.services.file_service import extract_text, store_file
from datetime import datetime

bp = Blueprint("materials", __name__, url_prefix="/api/materials")

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}


@bp.route("/upload", methods=["POST"])
@require_auth
def upload_material():
    uid = request.uid
    text_content = request.form.get("text_content")
    title = request.form.get("title", "Untitled Material")

    if text_content:
        extracted_text = text_content
        filename = "pasted_text.txt"
        file_url = None
    elif "file" in request.files:
        file = request.files["file"]
        if not file.filename:
            return error("No file selected")
        import os
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            return error(f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")
        file_bytes = file.read()
        if len(file_bytes) > 16 * 1024 * 1024:
            return error("File too large. Maximum size is 16MB")
        try:
            extracted_text = extract_text(file_bytes, file.filename)
        except Exception as e:
            return error(f"Failed to extract text: {str(e)}")
        filename = file.filename
        material_id_temp = generate_id()
        file_url = store_file(file_bytes, filename, material_id_temp)
    else:
        return error("No file or text content provided")

    if not extracted_text or len(extracted_text.strip()) < 50:
        return error("Extracted text is too short or empty")

    material_id = generate_id()
    material = {
        "id": material_id,
        "user_id": uid,
        "title": title,
        "filename": filename,
        "file_url": file_url,
        "text_content": extracted_text[:50000],
        "word_count": len(extracted_text.split()),
        "created_at": datetime.utcnow().isoformat(),
    }
    save_document("materials", material_id, material)
    return success({"material_id": material_id, "title": title, "word_count": material["word_count"]}, "Material uploaded successfully", 201)


@bp.route("/", methods=["GET"])
@require_auth
def get_materials():
    uid = request.uid
    materials = query_documents("materials", "user_id", "==", uid)
    for m in materials:
        m.pop("text_content", None)
    materials.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return success(materials)


@bp.route("/<material_id>", methods=["GET"])
@require_auth
def get_material(material_id):
    uid = request.uid
    material = get_document("materials", material_id)
    if not material or material.get("user_id") != uid:
        return error("Material not found", 404)
    return success(material)


@bp.route("/<material_id>/summary", methods=["GET"])
@require_auth
def get_summary(material_id):
    uid = request.uid
    material = get_document("materials", material_id)
    if not material or material.get("user_id") != uid:
        return error("Material not found", 404)
    if material.get("summary"):
        return success({"summary": material["summary"], "cached": True})
    try:
        summary = summarize_content(material["text_content"])
        save_document("materials", material_id, {"summary": summary})
        return success({"summary": summary, "cached": False})
    except Exception as e:
        return error(f"AI service error: {str(e)}", 500)


@bp.route("/<material_id>/flashcards", methods=["POST"])
@require_auth
def create_flashcards(material_id):
    uid = request.uid
    material = get_document("materials", material_id)
    if not material or material.get("user_id") != uid:
        return error("Material not found", 404)
    data = request.get_json() or {}
    count = min(int(data.get("count", 10)), 20)
    try:
        cards = generate_flashcards(material["text_content"], count)
        flashcard_set_id = generate_id()
        flashcard_set = {
            "id": flashcard_set_id,
            "user_id": uid,
            "material_id": material_id,
            "material_title": material.get("title", ""),
            "cards": cards,
            "created_at": datetime.utcnow().isoformat(),
        }
        save_document("flashcards", flashcard_set_id, flashcard_set)
        return success(flashcard_set, "Flashcards generated", 201)
    except Exception as e:
        import traceback

        print("\n" + "=" * 80)
        print("SUMMARY ERROR")
        traceback.print_exc()
        print("=" * 80 + "\n")

        return error(f"AI service error: {str(e)}", 500)
         #   return error(f"AI service error: {str(e)}", 500)
