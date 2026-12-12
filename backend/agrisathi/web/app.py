"""
Flask application factory for the AgriSathi JSON API.

The Next.js frontend is the only user interface; this service exposes
``/api/v1`` and nothing else.
"""

from flask import Flask, jsonify, request

from agrisathi.config import Config, config
from agrisathi.utils.logger import get_logger
from agrisathi.web.middleware import register_error_envelope, register_request_id
from agrisathi.web.routes.api import api_bp

logger = get_logger("agrisathi.web")

_ALLOWED_METHODS = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
_ALLOWED_HEADERS = "Content-Type, Authorization, X-Requested-With, Accept, X-Request-ID"


def _register_cors(app: Flask, allowed_origins: list) -> None:
    def resolve_origin() -> str:
        origin = request.headers.get("Origin")
        if "*" in allowed_origins:
            return origin or "*"
        if origin and origin in allowed_origins:
            return origin
        return allowed_origins[0] if allowed_origins else "*"

    @app.before_request
    def _preflight():
        if request.method == "OPTIONS":
            response = app.make_default_options_response()
            response.headers["Access-Control-Max-Age"] = "86400"
            return response

    @app.after_request
    def _cors_headers(response):
        response.headers["Access-Control-Allow-Origin"] = resolve_origin()
        response.headers["Access-Control-Allow-Methods"] = _ALLOWED_METHODS
        response.headers["Access-Control-Allow-Headers"] = _ALLOWED_HEADERS
        response.headers["Access-Control-Expose-Headers"] = "X-Request-ID"
        response.headers["Vary"] = "Origin"
        return response


def _register_error_handlers(app: Flask) -> None:
    def make(title: str, message: str, code: int):
        return jsonify({"error": title, "message": message}), code

    @app.errorhandler(400)
    def _bad_request(error):
        return make("Bad Request", getattr(error, "description", "Malformed request."), 400)

    @app.errorhandler(404)
    def _not_found(_error):
        return make("Not Found", "The requested API endpoint does not exist.", 404)

    @app.errorhandler(405)
    def _method_not_allowed(_error):
        return make("Method Not Allowed", "The HTTP method is not allowed for this endpoint.", 405)

    @app.errorhandler(422)
    def _unprocessable(_error):
        return make("Unprocessable Entity", "Invalid request parameters.", 422)

    @app.errorhandler(500)
    def _internal(error):
        logger.error("Internal Server Error: %s", error)
        return make("Internal Server Error", "An unexpected server error occurred.", 500)


def create_app(config_name: str = "default") -> Flask:
    """Create and configure the Flask application."""
    app_config = config.get(config_name, Config)

    app = Flask(__name__)
    app.config.from_object(app_config)
    app.json.sort_keys = False

    app.register_blueprint(api_bp)
    _register_cors(app, getattr(app_config, "CORS_ORIGINS", ["*"]))
    register_request_id(app)
    _register_error_handlers(app)
    register_error_envelope(app)

    logger.info("AgriSathi API initialised (%s).", config_name)
    return app
