import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.errors import http_exception_handler, validation_exception_handler
from app.middleware import RateLimitMiddleware, RequestLoggingMiddleware
from app.models import Quote
from app.routers import auth, quotes

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

SEED_QUOTES = [
    ("The only way to do great work is to love what you do.", "Steve Jobs"),
    ("Simplicity is the ultimate sophistication.", "Leonardo da Vinci"),
    ("Code is like humor. When you have to explain it, it's bad.", "Cory House"),
    ("First, solve the problem. Then, write the code.", "John Johnson"),
    ("React makes it painless to create interactive UIs.", "React docs"),
    ("The best way to predict the future is to invent it.", "Alan Kay"),
]


def seed_quotes() -> None:
    db = SessionLocal()
    try:
        if db.query(Quote).filter(Quote.deleted_at.is_(None)).count() == 0:
            for text, author in SEED_QUOTES:
                db.add(Quote(text=text, author=author, user_id=None, version=1))
            db.commit()
    except Exception:
        logging.getLogger(__name__).exception(
            "seed_quotes skipped — run `alembic upgrade head` if the schema is behind"
        )
        db.rollback()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Local DX: create missing tables. Prefer Alembic for real schema changes.
    Base.metadata.create_all(bind=engine)
    seed_quotes()
    yield


settings = get_settings()

app = FastAPI(
    title="ReactNext Tutorial API",
    description="Python FastAPI backend for the Next.js frontend tutorial",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)

# Last added = outermost. Logging wraps rate limit so 429s are logged too.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(RequestLoggingMiddleware)

app.include_router(auth.router, prefix="/api")
app.include_router(quotes.router, prefix="/api")


@app.get("/api/health")
def health():
    current = get_settings()
    return {
        "status": "ok",
        "backend": "fastapi",
        "database": current.database_kind,
        "migrations": "alembic",
        "rate_limit_per_minute": current.rate_limit_per_minute if current.rate_limit_enabled else None,
    }
