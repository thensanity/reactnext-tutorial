from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class UserOut(BaseModel):
    id: int
    email: EmailStr
    name: str
    role: Literal["user", "admin"] = "user"

    model_config = {"from_attributes": True}


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    email: EmailStr
    password: str = Field(min_length=6, max_length=100)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class RefreshIn(BaseModel):
    refresh_token: str = Field(min_length=1)


class QuoteOut(BaseModel):
    id: int
    text: str
    author: str
    user_id: int | None = None
    version: int = 1
    can_edit: bool = False

    model_config = {"from_attributes": True}


class QuoteCreate(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    author: str = Field(min_length=1, max_length=100)


class QuoteUpdate(BaseModel):
    text: str | None = Field(default=None, min_length=1, max_length=500)
    author: str | None = Field(default=None, min_length=1, max_length=100)
    # Client must send the version it loaded; mismatch → 409
    version: int = Field(ge=1, description="Expected quote version for optimistic locking")


class QuotePage(BaseModel):
    items: list[QuoteOut]
    page: int
    limit: int
    total: int
    pages: int
