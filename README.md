# ReactNext Tutorial — Next.js + FastAPI

Full-stack learning project: a **quotes app** with auth, CRUD, search, pagination, soft delete, roles, and optimistic locking. Frontend and backend are separate processes that talk over HTTP JSON.

## Architecture

```
Browser (Next.js :3000)
    │  fetch + Bearer JWT
    ▼
FastAPI (:8000)
    │  SQLAlchemy
    ▼
SQLite (local) / Postgres (prod)
```

| Layer | Language / runtime | Role |
| --- | --- | --- |
| **Frontend** | TypeScript, React 19, Next.js App Router | UI, client routing, forms, auth session in the browser |
| **Backend** | Python 3, FastAPI, Uvicorn | REST API, JWT auth, AuthZ, business rules |
| **Data** | SQLAlchemy + Alembic | Models and migrations (SQLite or Postgres) |
| **Validation** | Zod (FE) · Pydantic (BE) | Request/form validation at each edge |
| **Tests** | Vitest + Playwright (FE) · pytest (BE) | Unit, API, and smoke E2E |
| **Ops** | Docker Compose, GitHub Actions | Local containers and CI |

## Frontend (TypeScript / Next.js)

**How it works:** React client components call `src/lib/api.ts`, which `fetch`es the FastAPI base URL (`NEXT_PUBLIC_API_URL`). Access + refresh tokens live in `localStorage` via `AuthProvider`.

| Concern | Approach |
| --- | --- |
| UI | React components (`QuotesPageClient`, forms, skeletons) |
| Routing | Next.js App Router (`/quotes`, `/quotes/[id]/edit`, `/learn`) |
| API client | Typed `api.*` helpers; snake_case → camelCase mapping |
| Auth UX | Login/register; silent refresh; hide Edit/Remove unless `can_edit` |
| Client validation | Zod schemas before submit |
| Testing | Vitest (mocked `fetch`) · Playwright smoke |

Start:

```bash
npm install
npm run dev
```

## Backend (Python / FastAPI)

**How it works:** FastAPI routers under `backend/app/routers/` expose `/api/auth/*` and `/api/quotes/*`. SQLAlchemy maps users/quotes; Alembic migrates schema. JWT access tokens authorize mutations; refresh tokens rotate on `/api/auth/refresh`.

| Concern | Approach |
| --- | --- |
| HTTP API | FastAPI + Pydantic request/response models |
| AuthN | JWT access + refresh (`python-jose`), bcrypt passwords |
| AuthZ | Owner or `role=admin` (`ADMIN_EMAILS`); server sets `can_edit` |
| Concurrency | Quote `version` on PATCH → `409 VERSION_CONFLICT` if stale |
| Soft delete | `deleted_at`; lists/gets ignore deleted rows |
| Config | `pydantic-settings` + `backend/.env` |
| Testing | pytest + TestClient |

Start:

```bash
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1   # Windows
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Notable product features

- Pagination, search (`q`), sort, `mine=true`
- Soft delete, rate limiting, request logging
- Admin promotion via `ADMIN_EMAILS` in `backend/.env`
- Threat notes: [`THREAT_MODEL.md`](./THREAT_MODEL.md)
- Learning path UI: [`/learn`](http://localhost:3000/learn)
- Deploy notes: [`DEPLOY.md`](./DEPLOY.md) · Docker: [`DOCKER.md`](./DOCKER.md)

## Quick test commands

```bash
npm test                 # Vitest
npm run test:e2e         # Playwright
cd backend && pytest     # FastAPI tests
npm run lint
```

## Env files (never commit secrets)

- Frontend: `.env.local` ← copy from `.env.example` (`NEXT_PUBLIC_API_URL`)
- Backend: `backend/.env` ← copy from `backend/.env.example` (`AUTH_SECRET`, `ADMIN_EMAILS`, …)

## License / intent

Personal full-stack tutorial repo for practicing mid → early-senior patterns (AuthZ, concurrency, threat modeling, FE/BE split).
