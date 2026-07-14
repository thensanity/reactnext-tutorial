import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.middleware import clear_rate_limit_state


SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture()
def client():
    clear_rate_limit_state()
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
    clear_rate_limit_state()


def _auth_header(client: TestClient, email: str = "alice@example.com") -> dict[str, str]:
    register = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": email, "password": "secret12"},
    )
    assert register.status_code == 201, register.text
    token = register.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health(client: TestClient):
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["backend"] == "fastapi"
    assert body["database"] == "sqlite"
    assert body["migrations"] == "alembic"
    assert "rate_limit_per_minute" in body


def test_alembic_initial_revision_exists():
    from pathlib import Path

    versions = list(Path("alembic/versions").glob("*initial*.py"))
    assert versions, "Expected an Alembic initial migration under alembic/versions/"


def test_settings_defaults():
    from app.config import Settings, normalize_database_url

    settings = Settings()
    assert settings.database_url.startswith("sqlite")
    assert "http://localhost:3000" in settings.cors_origin_list
    assert len(settings.auth_secret) >= 16

    assert normalize_database_url("postgres://u:p@h/db").startswith("postgresql+psycopg://")
    assert normalize_database_url("postgresql://u:p@h/db").startswith("postgresql+psycopg://")
    assert normalize_database_url("sqlite:///./x.db") == "sqlite:///./x.db"


def test_create_update_delete_quote(client: TestClient):
    headers = _auth_header(client)

    created = client.post(
        "/api/quotes",
        headers=headers,
        json={"text": "Original quote", "author": "Alice"},
    )
    assert created.status_code == 201
    quote_id = created.json()["id"]
    assert created.json()["text"] == "Original quote"

    updated = client.patch(
        f"/api/quotes/{quote_id}",
        headers=headers,
        json={"text": "Updated quote", "author": "Alice Edited", "version": 1},
    )
    assert updated.status_code == 200
    assert updated.json()["text"] == "Updated quote"
    assert updated.json()["author"] == "Alice Edited"
    assert updated.json()["version"] == 2
    assert updated.json()["can_edit"] is True

    fetched = client.get(f"/api/quotes/{quote_id}")
    assert fetched.status_code == 200
    assert fetched.json()["text"] == "Updated quote"
    assert fetched.json()["version"] == 2
    assert fetched.json()["can_edit"] is False  # anonymous viewer

    authed_get = client.get(f"/api/quotes/{quote_id}", headers=headers)
    assert authed_get.json()["can_edit"] is True

    deleted = client.delete(f"/api/quotes/{quote_id}", headers=headers)
    assert deleted.status_code == 204

    missing = client.get(f"/api/quotes/{quote_id}")
    assert missing.status_code == 404

    listed = client.get("/api/quotes?limit=50")
    assert listed.status_code == 200
    assert all(item["id"] != quote_id for item in listed.json()["items"])

    # Soft-deleted quotes cannot be deleted again
    again = client.delete(f"/api/quotes/{quote_id}", headers=headers)
    assert again.status_code == 404


def test_soft_delete_keeps_database_row(client: TestClient):
    from app.models import Quote

    headers = _auth_header(client, "soft-row@example.com")
    created = client.post(
        "/api/quotes",
        headers=headers,
        json={"text": "Keep me", "author": "Alice"},
    )
    quote_id = created.json()["id"]

    assert client.delete(f"/api/quotes/{quote_id}", headers=headers).status_code == 204

    db = TestingSessionLocal()
    try:
        row = db.get(Quote, quote_id)
        assert row is not None
        assert row.deleted_at is not None
        assert row.text == "Keep me"
    finally:
        db.close()


def test_cannot_edit_someone_elses_quote(client: TestClient):
    alice = _auth_header(client, "alice@example.com")
    bob = _auth_header(client, "bob@example.com")

    created = client.post(
        "/api/quotes",
        headers=alice,
        json={"text": "Alice only", "author": "Alice"},
    )
    quote_id = created.json()["id"]

    forbidden = client.patch(
        f"/api/quotes/{quote_id}",
        headers=bob,
        json={"text": "Hacked", "version": 1},
    )
    assert forbidden.status_code == 403
    assert forbidden.json()["code"] == "FORBIDDEN"

    bob_view = client.get(f"/api/quotes/{quote_id}", headers=bob)
    assert bob_view.status_code == 200
    assert bob_view.json()["can_edit"] is False


def test_admin_can_modify_others_quote(client: TestClient, monkeypatch):
    from app.config import get_settings

    monkeypatch.setenv("ADMIN_EMAILS", "admin@example.com")
    get_settings.cache_clear()

    alice = _auth_header(client, "alice-owned@example.com")
    admin = _auth_header(client, "admin@example.com")

    me = client.get("/api/auth/me", headers=admin)
    assert me.status_code == 200
    assert me.json()["role"] == "admin"

    created = client.post(
        "/api/quotes",
        headers=alice,
        json={"text": "Alice quote", "author": "Alice"},
    )
    quote_id = created.json()["id"]

    admin_view = client.get(f"/api/quotes/{quote_id}", headers=admin)
    assert admin_view.json()["can_edit"] is True

    updated = client.patch(
        f"/api/quotes/{quote_id}",
        headers=admin,
        json={"text": "Moderated", "version": 1},
    )
    assert updated.status_code == 200
    assert updated.json()["text"] == "Moderated"
    assert updated.json()["version"] == 2

    get_settings.cache_clear()


def test_patch_version_conflict(client: TestClient):
    headers = _auth_header(client, "conflict@example.com")
    created = client.post(
        "/api/quotes",
        headers=headers,
        json={"text": "v1 text", "author": "Alice"},
    )
    quote_id = created.json()["id"]
    assert created.json()["version"] == 1

    first = client.patch(
        f"/api/quotes/{quote_id}",
        headers=headers,
        json={"text": "first win", "version": 1},
    )
    assert first.status_code == 200
    assert first.json()["version"] == 2

    stale = client.patch(
        f"/api/quotes/{quote_id}",
        headers=headers,
        json={"text": "stale write", "version": 1},
    )
    assert stale.status_code == 409
    assert stale.json()["code"] == "VERSION_CONFLICT"


def test_list_quotes_paginated(client: TestClient):
    headers = _auth_header(client)

    for i in range(7):
        created = client.post(
            "/api/quotes",
            headers=headers,
            json={"text": f"Quote {i}", "author": "Alice"},
        )
        assert created.status_code == 201

    page1 = client.get("/api/quotes?page=1&limit=3")
    assert page1.status_code == 200
    body = page1.json()
    assert body["page"] == 1
    assert body["limit"] == 3
    assert body["total"] == 7
    assert body["pages"] == 3
    assert len(body["items"]) == 3
    assert body["items"][0]["text"] == "Quote 0"

    page3 = client.get("/api/quotes?page=3&limit=3")
    assert page3.status_code == 200
    last = page3.json()
    assert last["page"] == 3
    assert len(last["items"]) == 1
    assert last["items"][0]["text"] == "Quote 6"


def test_list_quotes_search(client: TestClient):
    headers = _auth_header(client)

    samples = [
        ("React makes UIs easy", "React docs"),
        ("Simplicity is sophistication", "da Vinci"),
        ("Another React tip", "Dan"),
    ]
    for text, author in samples:
        created = client.post(
            "/api/quotes",
            headers=headers,
            json={"text": text, "author": author},
        )
        assert created.status_code == 201

    by_text = client.get("/api/quotes?q=react&limit=10")
    assert by_text.status_code == 200
    body = by_text.json()
    assert body["total"] == 2
    assert all("react" in item["text"].lower() for item in body["items"])

    by_author = client.get("/api/quotes?q=vinci")
    assert by_author.status_code == 200
    assert by_author.json()["total"] == 1
    assert by_author.json()["items"][0]["author"] == "da Vinci"

    none = client.get("/api/quotes?q=zzzz-no-match")
    assert none.status_code == 200
    assert none.json()["total"] == 0
    assert none.json()["items"] == []


def test_error_envelope_shapes(client: TestClient):
    missing = client.get("/api/quotes/999999")
    assert missing.status_code == 404
    body = missing.json()
    assert body["error"] == "Quote not found"
    assert body["code"] == "NOT_FOUND"
    assert "detail" not in body

    bad_login = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "wrongpass"},
    )
    assert bad_login.status_code == 401
    assert bad_login.json()["error"] == "Invalid email or password."
    assert bad_login.json()["code"] == "INVALID_CREDENTIALS"

    invalid = client.post(
        "/api/auth/register",
        json={"name": "A", "email": "not-an-email", "password": "short"},
    )
    assert invalid.status_code == 422
    payload = invalid.json()
    assert payload["error"] == "Validation failed."
    assert payload["code"] == "VALIDATION_ERROR"
    assert "email" in payload["fields"] or "password" in payload["fields"]

    unauth = client.post("/api/quotes", json={"text": "x", "author": "y"})
    assert unauth.status_code == 401
    assert unauth.json()["error"] == "Not authenticated"
    assert unauth.json()["code"] == "UNAUTHENTICATED"


def test_list_quotes_mine(client: TestClient):
    alice = _auth_header(client, "alice-mine@example.com")
    bob = _auth_header(client, "bob-mine@example.com")

    for text in ("Alice A", "Alice B"):
        created = client.post(
            "/api/quotes",
            headers=alice,
            json={"text": text, "author": "Alice"},
        )
        assert created.status_code == 201

    created_bob = client.post(
        "/api/quotes",
        headers=bob,
        json={"text": "Bob only", "author": "Bob"},
    )
    assert created_bob.status_code == 201

    mine = client.get("/api/quotes?mine=true&limit=20", headers=alice)
    assert mine.status_code == 200
    body = mine.json()
    assert body["total"] == 2
    assert all(item["text"].startswith("Alice") for item in body["items"])

    unauth_mine = client.get("/api/quotes?mine=true")
    assert unauth_mine.status_code == 401
    assert unauth_mine.json()["code"] == "UNAUTHENTICATED"


def test_list_quotes_sort(client: TestClient):
    headers = _auth_header(client, "sort@example.com")

    for text, author in (("Zed quote", "Zed"), ("Alpha quote", "Alpha"), ("Mid quote", "Mid")):
        created = client.post(
            "/api/quotes",
            headers=headers,
            json={"text": text, "author": author},
        )
        assert created.status_code == 201

    by_author = client.get("/api/quotes?sort=author_asc&limit=50")
    assert by_author.status_code == 200
    authors = [item["author"] for item in by_author.json()["items"]]
    # Seed quotes may exist; ensure our Alpha appears before Zed among created ones
    assert authors.index("Alpha") < authors.index("Zed")

    by_id_desc = client.get("/api/quotes?sort=id_desc&limit=50")
    assert by_id_desc.status_code == 200
    ids = [item["id"] for item in by_id_desc.json()["items"]]
    assert ids == sorted(ids, reverse=True)

    invalid = client.get("/api/quotes?sort=not_a_sort")
    assert invalid.status_code == 422


def test_rate_limit_returns_429(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    from app.config import get_settings

    clear_rate_limit_state()
    monkeypatch.setenv("RATE_LIMIT_PER_MINUTE", "5")
    monkeypatch.setenv("RATE_LIMIT_ENABLED", "true")
    get_settings.cache_clear()

    for _ in range(5):
        response = client.get("/api/quotes?limit=1")
        assert response.status_code == 200, response.text

    limited = client.get("/api/quotes?limit=1")
    assert limited.status_code == 429
    body = limited.json()
    assert body["error"] == "Too many requests. Slow down and try again."
    assert body["code"] == "RATE_LIMITED"
    assert "Retry-After" in limited.headers

    # Health stays available under load
    assert client.get("/api/health").status_code == 200

    get_settings.cache_clear()
    clear_rate_limit_state()


def test_refresh_token_flow(client: TestClient):
    register = client.post(
        "/api/auth/register",
        json={"name": "Refresh", "email": "refresh@example.com", "password": "secret12"},
    )
    assert register.status_code == 201
    body = register.json()
    assert "refresh_token" in body
    access = body["access_token"]
    refresh = body["refresh_token"]

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert me.status_code == 200
    assert me.json()["email"] == "refresh@example.com"

    # Refresh token cannot be used as a Bearer access token
    bad = client.get("/api/auth/me", headers={"Authorization": f"Bearer {refresh}"})
    assert bad.status_code == 401
    assert bad.json()["code"] == "INVALID_TOKEN"

    rotated = client.post("/api/auth/refresh", json={"refresh_token": refresh})
    assert rotated.status_code == 200
    assert rotated.json()["access_token"] != access
    assert rotated.json()["refresh_token"] != refresh

    me2 = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {rotated.json()['access_token']}"},
    )
    assert me2.status_code == 200
