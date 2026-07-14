from datetime import datetime, timedelta, timezone
from typing import Any, Literal
from uuid import uuid4

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.errors import raise_api_error
from app.models import Quote, User

ALGORITHM = "HS256"
TokenKind = Literal["access", "refresh"]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def _encode(payload: dict[str, Any]) -> str:
    return jwt.encode(payload, get_settings().auth_secret, algorithm=ALGORITHM)


def create_access_token(user: User) -> str:
    settings = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    return _encode(
        {
            "sub": str(user.id),
            "email": user.email,
            "name": user.name,
            "type": "access",
            "jti": str(uuid4()),
            "exp": expire,
        }
    )


def create_refresh_token(user: User) -> str:
    settings = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(days=settings.refresh_token_expire_days)
    return _encode(
        {
            "sub": str(user.id),
            "type": "refresh",
            "jti": str(uuid4()),
            "exp": expire,
        }
    )


def create_token_pair(user: User) -> tuple[str, str]:
    return create_access_token(user), create_refresh_token(user)


def decode_token(token: str, *, expected_type: TokenKind | None = None) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, get_settings().auth_secret, algorithms=[ALGORITHM])
    except JWTError:
        raise_api_error(status.HTTP_401_UNAUTHORIZED, "Invalid token", code="INVALID_TOKEN")

    token_type = payload.get("type", "access")
    if expected_type is not None and token_type != expected_type:
        raise_api_error(status.HTTP_401_UNAUTHORIZED, "Invalid token type", code="INVALID_TOKEN")

    return payload


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise_api_error(status.HTTP_401_UNAUTHORIZED, "Not authenticated", code="UNAUTHENTICATED")

    payload = decode_token(credentials.credentials, expected_type="access")

    try:
        user_id = int(payload.get("sub", "0"))
    except (TypeError, ValueError):
        raise_api_error(status.HTTP_401_UNAUTHORIZED, "Invalid token", code="INVALID_TOKEN")

    user = db.get(User, user_id)
    if user is None:
        raise_api_error(status.HTTP_401_UNAUTHORIZED, "User not found", code="USER_NOT_FOUND")

    return user


def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User | None:
    if credentials is None:
        return None

    try:
        return get_current_user(credentials, db)
    except HTTPException:
        return None


def resolve_role_for_email(email: str) -> str:
    if email.lower().strip() in get_settings().admin_email_set:
        return "admin"
    return "user"


def sync_user_role(user: User, db: Session) -> User:
    """Keep role aligned with ADMIN_EMAILS (promote/demote on login/register)."""
    desired = resolve_role_for_email(user.email)
    if user.role != desired:
        user.role = desired
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


def can_modify_quote(quote: Quote, user: User) -> bool:
    """Owner or admin may mutate; orphan quotes (no owner) are admin-only."""
    if user.is_admin:
        return True
    if quote.user_id is None:
        return False
    return quote.user_id == user.id


def require_quote_write_access(quote: Quote, user: User) -> None:
    if not can_modify_quote(quote, user):
        raise_api_error(
            403,
            "You can only modify quotes you created.",
            code="FORBIDDEN",
        )
