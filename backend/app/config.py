from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Always load backend/.env even if uvicorn is started from the repo root
_BACKEND_DIR = Path(__file__).resolve().parent.parent
_ENV_FILE = _BACKEND_DIR / ".env"


def normalize_database_url(url: str) -> str:
    """Railway/Heroku often give postgres:// — SQLAlchemy 2 + psycopg3 need postgresql+psycopg://."""
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url.removeprefix("postgres://")
    if url.startswith("postgresql://") and not url.startswith("postgresql+"):
        return "postgresql+psycopg://" + url.removeprefix("postgresql://")
    return url


class Settings(BaseSettings):
    """App config from environment / backend/.env (never commit secrets)."""

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    auth_secret: str = "dev-secret-change-me-in-production-32chars"
    database_url: str = "sqlite:///./tutorial.db"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    rate_limit_enabled: bool = True
    rate_limit_per_minute: int = 120
    # Comma-separated emails that receive role=admin on register/login
    admin_emails: str = ""

    @field_validator("database_url")
    @classmethod
    def _normalize_db_url(cls, value: str) -> str:
        return normalize_database_url(value)

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def admin_email_set(self) -> set[str]:
        return {
            email.strip().lower()
            for email in self.admin_emails.split(",")
            if email.strip()
        }

    @property
    def database_kind(self) -> str:
        if self.database_url.startswith("sqlite"):
            return "sqlite"
        if "postgres" in self.database_url:
            return "postgres"
        return "other"


@lru_cache
def get_settings() -> Settings:
    return Settings()
