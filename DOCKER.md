# Docker Compose (local full stack)

Run API + Next.js with one command (Docker Desktop required):

## SQLite (default)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API / docs: http://localhost:8000/docs

SQLite data lives in the `api-data` volume (`DATABASE_URL=sqlite:////data/tutorial.db`).

## Postgres (prod-like local)

```bash
# PowerShell
$env:DATABASE_URL="postgresql+psycopg://tutorial:tutorial@db:5432/tutorial"
docker compose --profile postgres up --build
```

```bash
# bash
DATABASE_URL=postgresql+psycopg://tutorial:tutorial@db:5432/tutorial \
  docker compose --profile postgres up --build
```

This starts `db` (Postgres 16) and points the API at it. On start, the API still runs `alembic upgrade head`.

## Notes

`NEXT_PUBLIC_API_URL` is baked in at **build** time as `http://localhost:8000`
because the browser talks to the host, not the Docker internal network.

See `DEPLOY.md` for hosting FastAPI + Postgres on Railway / Render / Fly.
