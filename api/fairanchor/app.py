import secrets
import time
from typing import Annotated
from uuid import UUID

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from fairanchor.config import Settings
from fairanchor.database import make_engine, sessions
from fairanchor.intake import RateLimited, SubmissionConflict, limit_requests, receive
from fairanchor.schemas import DemoSubmission, Receipt, WebsiteInquiry


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings.from_environment()
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    app.state.engine = make_engine(settings.database_url)
    app.state.sessions = sessions(app.state.engine)

    @app.middleware("http")
    async def protect_local_harness(request: Request, call_next):
        async def handle():
            if request.client is None or request.client.host not in {
                "127.0.0.1",
                "::1",
                "testclient",
            }:
                return JSONResponse({"error": "local_access_only"}, status_code=403)
            if request.url.path != "/health":
                expected = f"Bearer {settings.token}".encode()

                if not secrets.compare_digest(
                    request.headers.get("authorization", "").encode(), expected
                ):
                    return JSONResponse({"error": "unauthorized"}, status_code=401)

            if request.query_params:
                return JSONResponse({"error": "query_parameters_not_supported"}, status_code=400)

            if request.method == "POST":
                if request.headers.get("content-type", "").split(";")[0] != "application/json":
                    return JSONResponse({"error": "json_required"}, status_code=415)

                # Bound actual bytes, even when Content-Length is absent or dishonest.
                body = bytearray()

                async for chunk in request.stream():
                    body.extend(chunk)

                    if len(body) > 2048:
                        return JSONResponse({"error": "body_too_large"}, status_code=413)

                request._body = bytes(body)

            return await call_next(request)

        response = await handle()
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Robots-Tag"] = "noindex, nofollow"
        response.headers["X-Content-Type-Options"] = "nosniff"

        return response

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_request, _error):
        # FastAPI's default errors may echo submitted values; return no input details.
        return JSONResponse({"error": "invalid_demo_request"}, status_code=422)

    @app.exception_handler(SQLAlchemyError)
    async def storage_failure(_request, _error):
        return JSONResponse(
            {
                "error": "storage_unavailable",
                "message": "Receipt unconfirmed. Retry with the same key.",
            },
            status_code=503,
            headers={"Retry-After": "30"},
        )

    @app.get("/health")
    def health():
        return {"mode": "fictional-development-only"}

    @app.post("/api/dev/inquiries", response_model=Receipt, status_code=202)
    def submit(body: DemoSubmission, idempotency_key: Annotated[UUID, Header()]):
        now = int(time.time())

        try:
            limit_requests(app.state.sessions, now)
            return receive(app.state.sessions, body, str(idempotency_key), now)
        except RateLimited:
            raise HTTPException(
                429, "Try later with the same submission key.", headers={"Retry-After": "60"}
            ) from None
        except SubmissionConflict:
            raise HTTPException(
                409, "Submission key already used for a different request."
            ) from None

    @app.post("/api/intake", response_model=Receipt, status_code=202)
    def website_submit(body: WebsiteInquiry, idempotency_key: Annotated[UUID, Header()]):
        return submit(body, idempotency_key)

    return app
