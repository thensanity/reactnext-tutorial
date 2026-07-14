from datetime import datetime, timezone
from math import ceil
from typing import Literal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.auth import (
    can_modify_quote,
    get_current_user,
    get_optional_user,
    require_quote_write_access,
)
from app.database import get_db
from app.errors import raise_api_error
from app.models import Quote, User
from app.schemas import QuoteCreate, QuoteOut, QuotePage, QuoteUpdate

router = APIRouter(prefix="/quotes", tags=["quotes"])

SortOption = Literal["id_asc", "id_desc", "author_asc", "author_desc", "newest", "oldest"]

SORT_COLUMNS = {
    "id_asc": Quote.id.asc(),
    "id_desc": Quote.id.desc(),
    "author_asc": Quote.author.asc(),
    "author_desc": Quote.author.desc(),
    "newest": Quote.created_at.desc(),
    "oldest": Quote.created_at.asc(),
}


def _quote_out(quote: Quote, viewer: User | None = None) -> QuoteOut:
    return QuoteOut(
        id=quote.id,
        text=quote.text,
        author=quote.author,
        user_id=quote.user_id,
        version=quote.version,
        can_edit=bool(viewer and can_modify_quote(quote, viewer)),
    )


def _get_active_quote(db: Session, quote_id: int) -> Quote:
    quote = db.get(Quote, quote_id)
    if quote is None or quote.deleted_at is not None:
        raise_api_error(404, "Quote not found", code="NOT_FOUND")
    return quote


@router.get("", response_model=QuotePage)
def list_quotes(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1, description="1-based page number"),
    limit: int = Query(5, ge=1, le=50, description="Items per page"),
    q: str | None = Query(None, max_length=100, description="Search text and author"),
    mine: bool = Query(False, description="Only quotes created by the current user"),
    sort: SortOption = Query("id_asc", description="Sort order"),
    user: User | None = Depends(get_optional_user),
):
    query = db.query(Quote).filter(Quote.deleted_at.is_(None))

    if mine:
        if user is None:
            raise_api_error(
                401,
                "Sign in to view your quotes.",
                code="UNAUTHENTICATED",
            )
        query = query.filter(Quote.user_id == user.id)

    term = (q or "").strip()
    if term:
        pattern = f"%{term}%"
        query = query.filter(
            or_(Quote.text.ilike(pattern), Quote.author.ilike(pattern))
        )

    total = query.count()
    pages = ceil(total / limit) if total else 0
    offset = (page - 1) * limit

    quotes = (
        query.order_by(SORT_COLUMNS[sort])
        .offset(offset)
        .limit(limit)
        .all()
    )

    return QuotePage(
        items=[_quote_out(quote, user) for quote in quotes],
        page=page,
        limit=limit,
        total=total,
        pages=pages,
    )


@router.get("/{quote_id}", response_model=QuoteOut)
def get_quote(
    quote_id: int,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    return _quote_out(_get_active_quote(db, quote_id), user)


@router.post("", response_model=QuoteOut, status_code=status.HTTP_201_CREATED)
def create_quote(
    payload: QuoteCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    text = payload.text.strip()
    author = payload.author.strip()

    if not text or not author:
        fields = {
            **({} if text else {"text": "Quote is required."}),
            **({} if author else {"author": "Author is required."}),
        }
        raise_api_error(400, "Validation failed.", fields=fields, code="VALIDATION_ERROR")

    quote = Quote(text=text, author=author, user_id=user.id, version=1)
    db.add(quote)
    db.commit()
    db.refresh(quote)
    return _quote_out(quote, user)


@router.patch("/{quote_id}", response_model=QuoteOut)
def update_quote(
    quote_id: int,
    payload: QuoteUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    quote = _get_active_quote(db, quote_id)
    require_quote_write_access(quote, user)

    if payload.text is None and payload.author is None:
        raise_api_error(400, "Provide text and/or author to update.", code="VALIDATION_ERROR")

    if payload.version != quote.version:
        raise_api_error(
            409,
            "Quote was modified by someone else. Reload and try again.",
            code="VERSION_CONFLICT",
            fields={"version": f"Expected version {quote.version}."},
        )

    fields: dict[str, str] = {}

    if payload.text is not None:
        text = payload.text.strip()
        if not text:
            fields["text"] = "Quote is required."
        else:
            quote.text = text

    if payload.author is not None:
        author = payload.author.strip()
        if not author:
            fields["author"] = "Author is required."
        else:
            quote.author = author

    if fields:
        raise_api_error(400, "Validation failed.", fields=fields, code="VALIDATION_ERROR")

    quote.version += 1
    quote.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(quote)
    return _quote_out(quote, user)


@router.delete("/{quote_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quote(
    quote_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    quote = _get_active_quote(db, quote_id)
    require_quote_write_access(quote, user)

    quote.deleted_at = datetime.now(timezone.utc)
    db.commit()
