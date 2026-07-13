# FastAPI backend for the React/Next.js tutorial

## Run locally

```bash
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## Endpoints

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | no |
| POST | `/api/auth/login` | no |
| POST | `/api/auth/refresh` | no (needs refresh token body) |
| GET | `/api/auth/me` | yes (access token) |
| GET | `/api/quotes` | no (`?q=&page=&limit=&mine=&sort=` — `mine=true` needs auth) |
| GET | `/api/quotes/{id}` | no |
| POST | `/api/quotes` | yes |
| PATCH | `/api/quotes/{id}` | yes (owner only) |
| DELETE | `/api/quotes/{id}` | yes (owner only; soft delete via `deleted_at`) |

Uses SQLite file `tutorial.db` for local learning.

## Docker

From the repo root (with Docker Desktop running):

```bash
# SQLite (default)
docker compose up --build

# Postgres (prod-like)
# PowerShell:
$env:DATABASE_URL="postgresql+psycopg://tutorial:tutorial@db:5432/tutorial"
docker compose --profile postgres up --build
```

See `DOCKER.md` and `DEPLOY.md`.

## Configuration

Copy `backend/.env.example` → `backend/.env`:

| Variable | Purpose |
|----------|---------|
| `AUTH_SECRET` | JWT signing key |
| `DATABASE_URL` | SQLAlchemy URL (default SQLite) |
| `CORS_ORIGINS` | Comma-separated allowed frontends |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Short-lived access JWT lifetime (default 30) |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh JWT lifetime (default 7) |
| `RATE_LIMIT_ENABLED` | Turn rate limiting on/off |
| `RATE_LIMIT_PER_MINUTE` | Max requests per IP per minute (default 120) |

Access logs print to the terminal (`app.access`). Over-limit clients get `429` with `{ "code": "RATE_LIMITED" }`. `/api/health` is exempt.

Frontend: set `NEXT_PUBLIC_API_URL` in `.env.local` (see root `.env.example`).

## Migrations (Alembic)

Schema changes should go through Alembic (not hand-editing SQLite):

```bash
cd backend
.\.venv\Scripts\Activate.ps1
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```

- Initial migration: `alembic/versions/0001_initial_users_quotes.py`
- Soft delete: `alembic/versions/0002_soft_delete_quotes.py`
- Fresh DB: `alembic upgrade head` then start uvicorn
- Already have tables from older tutorial runs: `alembic stamp head` once, or `alembic upgrade head` to add new columns

Startup still runs `create_all` for local convenience; Alembic is the real migration path when models change.

## Error envelope

All errors return JSON shaped like:

```json
{
  "error": "Human-readable message",
  "fields": { "email": "Email is already taken." },
  "code": "EMAIL_TAKEN"
}
```

`fields` and `code` are optional. See `app/errors.py`.

## Tests

```bash
cd backend
.\.venv\Scripts\Activate.ps1
pytest
```
