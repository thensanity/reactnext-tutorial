import logging
import time
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.config import get_settings

access_logger = logging.getLogger("app.access")

# client_ip -> timestamps of recent requests (for rate limiting)
_rate_hits: dict[str, deque[float]] = defaultdict(deque)

SKIP_RATE_LIMIT_PATHS = {
    "/api/health",
    "/docs",
    "/openapi.json",
    "/redoc",
}


def clear_rate_limit_state() -> None:
    _rate_hits.clear()


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client:
        return request.client.host
    return "unknown"


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start = time.perf_counter()
        response = await call_next(request)
        elapsed_ms = (time.perf_counter() - start) * 1000
        access_logger.info(
            "%s %s -> %s (%.1fms)",
            request.method,
            request.url.path,
            response.status_code,
            elapsed_ms,
        )
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        settings = get_settings()
        if not settings.rate_limit_enabled:
            return await call_next(request)

        path = request.url.path
        if path in SKIP_RATE_LIMIT_PATHS or path.startswith("/docs"):
            return await call_next(request)

        limit = settings.rate_limit_per_minute
        window = 60.0
        now = time.monotonic()
        key = _client_key(request)
        hits = _rate_hits[key]

        while hits and now - hits[0] > window:
            hits.popleft()

        if len(hits) >= limit:
            retry_after = max(1, int(window - (now - hits[0])))
            return JSONResponse(
                status_code=429,
                content={
                    "error": "Too many requests. Slow down and try again.",
                    "code": "RATE_LIMITED",
                },
                headers={"Retry-After": str(retry_after)},
            )

        hits.append(now)
        return await call_next(request)
