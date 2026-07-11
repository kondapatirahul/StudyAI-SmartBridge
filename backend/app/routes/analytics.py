from flask import Blueprint, request
from app.utils.auth_middleware import require_auth
from app.utils.helpers import success, error
from app.firebase_config import save_document, get_document, query_documents

bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")


@bp.route("/dashboard", methods=["GET"])
@require_auth
def get_dashboard():
    uid = request.uid
    stats = get_document("user_stats", uid) or {}
    materials = query_documents("materials", "user_id", "==", uid)
    results = query_documents("quiz_results", "user_id", "==", uid)

    total_quizzes = len(results)
    avg_score = 0
    if results:
        avg_score = round(sum(r.get("score", 0) for r in results) / total_quizzes, 1)

    results.sort(key=lambda x: x.get("submitted_at", ""), reverse=True)
    recent_quizzes = []
    for r in results[:5]:
        recent_quizzes.append({
            "id": r.get("id"),
            "material_title": r.get("material_title"),
            "score": r.get("score"),
            "total": r.get("total"),
            "submitted_at": r.get("submitted_at"),
            "question_type": r.get("question_type"),
        })

    topic_scores = {}
    for r in results:
        for res in r.get("results", []):
            topic = res.get("topic", "General")
            if topic not in topic_scores:
                topic_scores[topic] = {"correct": 0, "total": 0}
            topic_scores[topic]["total"] += 1
            if res.get("is_correct"):
                topic_scores[topic]["correct"] += 1

    topic_accuracy = []
    for topic, data in topic_scores.items():
        acc = round((data["correct"] / data["total"]) * 100, 1) if data["total"] > 0 else 0
        topic_accuracy.append({"topic": topic, "accuracy": acc, "total": data["total"]})
    topic_accuracy.sort(key=lambda x: x["accuracy"])

    score_trend = [{"date": r.get("submitted_at", "")[:10], "score": r.get("score", 0)}
                   for r in reversed(results[-10:])]

    return success({
        "total_materials": len(materials),
        "total_quizzes": total_quizzes,
        "avg_score": avg_score,
        "weak_topics": stats.get("weak_topics", [])[:5],
        "recent_quizzes": recent_quizzes,
        "topic_accuracy": topic_accuracy[:10],
        "score_trend": score_trend,
    })
