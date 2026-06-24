# hello-express-pg

A minimal **Express + PostgreSQL** hello-world, built to deploy on
[Hangar](https://hangar) (or any Nixpacks/buildpack platform like Railway).

It serves a single page at `/`:

- **`Connected ✓`** — the app reached Postgres.
- **`Database unavailable`** — `DATABASE_URL` is set but the query failed.
- **`No database configured`** — no `DATABASE_URL` is set.

The page is fully static markup. **No environment variables or request data are
ever rendered or logged.**

## How it works

- Listens on `0.0.0.0:$PORT` — the platform provides `PORT`; falls back to `3000`
  locally.
- Connects to Postgres via `DATABASE_URL`. On Hangar this is auto-wired when you
  connect a PostgreSQL block to this web service.

## Environment variables

| Variable       | Required | Provided by                                  |
| -------------- | -------- | -------------------------------------------- |
| `PORT`         | no       | The platform (Hangar/Railway). Default `3000`. |
| `DATABASE_URL` | no       | Auto-wired from a connected PostgreSQL block. |

## Run locally

```bash
npm install
DATABASE_URL=postgresql://user:pass@localhost:5432/mydb npm start
# open http://localhost:3000
```

Without `DATABASE_URL` it still boots and shows "No database configured".

## Deploy with Hangar

1. Add a **Web Service** block, set its source to this Git repo.
2. Add a **PostgreSQL** block and connect the web service to it.
3. Deploy — Hangar builds the repo with Nixpacks, injects `DATABASE_URL` and
   `PORT`, and routes the public domain to `$PORT`.

## Endpoints

- `GET /` — status page (`200` when connected, `503` otherwise).
- `GET /healthz` — `{ "ok": true }`.

## License

MIT
