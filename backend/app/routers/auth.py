from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.auth import (
    create_token_pair,
    decode_token,
    get_current_user,
    hash_password,
    resolve_role_for_email,
    sync_user_role,
    verify_password,
)
from app.database import get_db
from app.errors import raise_api_error
from app.models import User
from app.schemas import LoginIn, RefreshIn, RegisterIn, TokenOut, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


def _token_response(user: User) -> TokenOut:
    access_token, refresh_token = create_token_pair(user)
    return TokenOut(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserOut.model_validate(user),
    )


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    name = payload.name.strip()

    if not name:
        raise_api_error(
            400,
            "Validation failed.",
            fields={"name": "Name is required."},
            code="VALIDATION_ERROR",
        )

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise_api_error(
            400,
            "An account with that email already exists.",
            fields={"email": "Email is already taken."},
            code="EMAIL_TAKEN",
        )

    user = User(
        email=email,
        name=name,
        password_hash=hash_password(payload.password),
        role=resolve_role_for_email(email),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return _token_response(user)


@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()

    if user is None or not verify_password(payload.password, user.password_hash):
        raise_api_error(401, "Invalid email or password.", code="INVALID_CREDENTIALS")

    user = sync_user_role(user, db)
    return _token_response(user)


@router.post("/refresh", response_model=TokenOut)
def refresh(payload: RefreshIn, db: Session = Depends(get_db)):
    token_payload = decode_token(payload.refresh_token, expected_type="refresh")

    try:
        user_id = int(token_payload.get("sub", "0"))
    except (TypeError, ValueError):
        raise_api_error(401, "Invalid token", code="INVALID_TOKEN")

    user = db.get(User, user_id)
    if user is None:
        raise_api_error(401, "User not found", code="USER_NOT_FOUND")

    user = sync_user_role(user, db)
    # Rotate both tokens on refresh (common production pattern)
    return _token_response(user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Promote/demote when ADMIN_EMAILS changes without forcing a re-login
    user = sync_user_role(user, db)
    return UserOut.model_validate(user)
