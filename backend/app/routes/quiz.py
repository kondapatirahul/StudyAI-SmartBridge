from flask import Blueprint, request
from app.utils.auth_middleware import require_auth
from app.utils.helpers import success, error
from app.firebase_config import save_document, get_document, query_documents, generate_id
from app.services.ai_service import generate_quiz, explain_answer
from datetime import datetime

bp = Blueprint("quiz", __name__, url_prefix="/api/quiz")

VALID_TYPES = {"mcq", "true_false", "short_answer"}


@bp.route("/generate", methods=["POST"])
@require_auth
def create_quiz():
    uid = request.uid
    data = request.get_json() or {}
    material_id = data.get("material_id")
    question_type = data.get("question_type", "mcq")
    count = min(int(data.get("count", 10)), 20)

    if not material_id:
        return error("material_id is required")
    if question_type not in VALID_TYPES:
        return error(f"question_type must be one of: {', '.join(VALID_TYPES)}")

    material = get_document("materials", material_id)
    if not material or material.get("user_id") != uid:
        return error("Material not found", 404)

    try:
        questions = generate_quiz(material["text_content"], question_type, count)
        quiz_id = generate_id()
        quiz = {
            "id": quiz_id,
            "user_id": uid,
            "material_id": material_id,
            "material_title": material.get("title", ""),
            "question_type": question_type,
            "questions": questions,
            "created_at": datetime.utcnow().isoformat(),
        }
        save_document("quizzes", quiz_id, quiz)
        return success(quiz, "Quiz generated", 201)
    except Exception as e:
        return error(f"AI service error: {str(e)}", 500)


@bp.route("/<quiz_id>", methods=["GET"])
@require_auth
def get_quiz(quiz_id):
    uid = request.uid
    quiz = get_document("quizzes", quiz_id)
    if not quiz or quiz.get("user_id") != uid:
        return error("Quiz not found", 404)
    return success(quiz)


@bp.route("/<quiz_id>/submit", methods=["POST"])
@require_auth
def submit_quiz(quiz_id):
    uid = request.uid
    quiz = get_document("quizzes", quiz_id)
    if not quiz or quiz.get("user_id") != uid:
        return error("Quiz not found", 404)

    data = request.get_json() or {}
    user_answers = data.get("answers", {})
    questions = quiz.get("questions", [])

    correct = 0
    results = []
    weak_topics = set()

    for i, q in enumerate(questions):
        user_ans = user_answers.get(str(i), "")
        correct_ans = q.get("correct_answer", "")
        is_correct = user_ans.strip().lower() == correct_ans.strip().lower()
        if is_correct:
            correct += 1
        else:
            weak_topics.add(q.get("topic", "General"))
        results.append({
            "question": q.get("question"),
            "user_answer": user_ans,
            "correct_answer": correct_ans,
            "is_correct": is_correct,
            "explanation": q.get("explanation", ""),
            "topic": q.get("topic", ""),
        })

    total = len(questions)
    score = round((correct / total) * 100, 1) if total > 0 else 0

    result_id = generate_id()
    result_doc = {
        "id": result_id,
        "user_id": uid,
        "quiz_id": quiz_id,
        "material_id": quiz.get("material_id"),
        "material_title": quiz.get("material_title"),
        "question_type": quiz.get("question_type"),
        "score": score,
        "correct": correct,
        "total": total,
        "weak_topics": list(weak_topics),
        "results": results,
        "submitted_at": datetime.utcnow().isoformat(),
    }
    save_document("quiz_results", result_id, result_doc)

    _update_user_stats(uid, score, list(weak_topics))

    return success(result_doc, "Quiz submitted")


def _update_user_stats(uid, score, weak_topics):
    from app.firebase_config import get_document, save_document
    stats = get_document("user_stats", uid) or {
        "user_id": uid, "total_quizzes": 0, "total_score": 0, "weak_topics": []
    }
    stats["total_quizzes"] = stats.get("total_quizzes", 0) + 1
    stats["total_score"] = stats.get("total_score", 0) + score
    existing_weak = set(stats.get("weak_topics", []))
    existing_weak.update(weak_topics)
    stats["weak_topics"] = list(existing_weak)[:20]
    save_document("user_stats", uid, stats)


@bp.route("/results", methods=["GET"])
@require_auth
def get_results():
    uid = request.uid
    results = query_documents("quiz_results", "user_id", "==", uid)
    results.sort(key=lambda x: x.get("submitted_at", ""), reverse=True)
    for r in results:
        r.pop("results", None)
    return success(results)


@bp.route("/results/<result_id>", methods=["GET"])
@require_auth
def get_result(result_id):
    uid = request.uid
    result = get_document("quiz_results", result_id)
    if not result or result.get("user_id") != uid:
        return error("Result not found", 404)
    return success(result)


@bp.route("/flashcards", methods=["GET"])
@require_auth
def get_flashcards():
    uid = request.uid
    sets = query_documents("flashcards", "user_id", "==", uid)
    sets.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return success(sets)
