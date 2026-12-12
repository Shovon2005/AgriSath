"""Request-scoped middleware: request IDs and the standard error envelope."""

import json
import uuid

from flask import Flask, g, request


def register_request_id(app: Flask) -> None:
    """Attach an ``X-Request-ID`` to every request and response."""

    @app.before_request
    def _assign_request_id():
        incoming = (request.headers.get("X-Request-ID") or "").strip()
        g.request_id = incoming[:64] if incoming else uuid.uuid4().hex[:12]

    @app.after_request
    def _echo_request_id(response):
        response.headers["X-Request-ID"] = getattr(g, "request_id", "-")
        return response


def register_error_envelope(app: Flask) -> None:
    """Normalise every JSON error body to ``{status, error, message, details, request_id}``."""

    @app.after_request
    def _wrap_errors(response):
        if response.status_code < 400 or response.mimetype != "application/json":
            return response
        try:
            body = json.loads(response.get_data(as_text=True))
        except (ValueError, TypeError):
            return response
        if not isinstance(body, dict) or "error" not in body:
            return response
        body.setdefault("status", "error")
        body.setdefault("message", str(body["error"]))
        body.setdefault("details", {})
        body["request_id"] = getattr(g, "request_id", "-")
        response.set_data(json.dumps(body))
        return response
