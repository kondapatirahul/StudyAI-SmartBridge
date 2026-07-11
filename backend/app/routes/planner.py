from flask import Blueprint, request
from app.utils.auth_middleware import require_auth
from app.utils.helpers import success, error
from app.firebase_config import save_document, get_document, query_documents, generate_id
from app.services.ai_service import generate_study_plan
from datetime import datetime

bp = Blueprint("planner", __name__, url_prefix="/api/planner")


@bp.route("/generate", methods=["POST"])
@require_auth
def create_plan():
    uid = request.uid
    data = request.get_json() or {}
    material_ids = data.get("material_ids", [])
    days = min(int(data.get("days", 7)), 14)

    stats = get_document("user_stats", uid) or {}
    weak_topics = stats.get("weak_topics", [])

    topics = []
    for mid in material_ids[:5]:
        mat = get_document("materials", mid)
        if mat and mat.get("user_id") == uid:
            topics.append(mat.get("title", "Unknown Topic"))

    if not topics:
        materials = query_documents("materials", "user_id", "==", uid)
        topics = [m.get("title", "Unknown") for m in materials[:5]]

    if not topics:
        topics = ["General Study"]

    try:
        plan_days = generate_study_plan(topics, weak_topics, days)
        plan_id = generate_id()
        plan = {
            "id": plan_id,
            "user_id": uid,
            "topics": topics,
            "weak_topics": weak_topics,
            "days": days,
            "plan": plan_days,
            "created_at": datetime.utcnow().isoformat(),
        }
        save_document("study_plans", plan_id, plan)
        return success(plan, "Study plan generated", 201)
    except Exception as e:
        return error(f"AI service error: {str(e)}", 500)


@bp.route("/latest", methods=["GET"])
@require_auth
def get_latest_plan():
    uid = request.uid
    plans = query_documents("study_plans", "user_id", "==", uid)
    if not plans:
        return success(None)
    plans.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return success(plans[0])
