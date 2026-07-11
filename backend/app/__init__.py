from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()


def create_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = int(os.getenv("MAX_CONTENT_LENGTH", 16 * 1024 * 1024))
    app.config["SECRET_KEY"] = os.getenv("FLASK_SECRET_KEY", "dev-secret-key")

    allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

    from app.routes.auth import bp as auth_bp
    from app.routes.materials import bp as materials_bp
    from app.routes.quiz import bp as quiz_bp
    from app.routes.planner import bp as planner_bp
    from app.routes.analytics import bp as analytics_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(materials_bp)
    app.register_blueprint(quiz_bp)
    app.register_blueprint(planner_bp)
    app.register_blueprint(analytics_bp)

    @app.route("/api/health")
    def health():
        return {"status": "ok", "service": "StudyAI API"}

    @app.errorhandler(404)
    def not_found(e):
        return {"error": "Endpoint not found"}, 404

    @app.errorhandler(413)
    def too_large(e):
        return {"error": "File too large"}, 413

    @app.errorhandler(500)
    def server_error(e):
        return {"error": "Internal server error"}, 500

    return app
