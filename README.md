# DocAI — Document summarization & Q&A (Part 1)

Node.js app, hexagonal architecture. **Part 1** delivers authentication: a login
that lands on an (empty) dashboard. Document summarization and Q&A come next.

## Stack

- **Express** — HTTP layer
- **PostgreSQL** — persistence (ready for documents/embeddings later)
- **JWT (httpOnly cookie) + bcryptjs** — authentication
- **Vanilla HTML/CSS/JS** — friendly UI, no build step
- **Docker Compose** — app + database

## Architecture (hexagonal / ports & adapters)

```
src/
  domain/                 # Pure business core — knows nothing about frameworks
    user/
      User.js             # Entity
      UserRepository.js   # Port (driven)
  application/            # Use cases + ports
    ports/
      PasswordHasher.js   # Port (driven)
      TokenService.js     # Port (driven)
    use-cases/
      LoginUser.js        # Orchestrates domain + ports
    errors.js
  infrastructure/         # Adapters — the outside world
    config/env.js
    persistence/          # Postgres adapter + schema
    security/             # bcrypt + JWT adapters
    http/                 # Express app, controllers, routes, middleware
  bootstrap/
    container.js          # Composition root (dependency wiring)
    seed.js               # Default user on first boot
public/                   # Login + dashboard frontend
tests/                    # Use-case tests with in-memory fakes
```

**The rule:** dependencies point inward. `domain` and `application` never import
from `infrastructure`. Adapters are chosen once, in `bootstrap/container.js`.

## Run with Docker (recommended)

```bash
docker compose up --build
```

Then open http://localhost:3000 and log in with the seeded user:

- **Email:** `admin@example.com`
- **Password:** `admin123`

## Run locally (without Docker)

You need a PostgreSQL instance. Create a `.env` file (see variables below), then:

```bash
npm install
npm run dev
```

### Environment variables

| Variable             | Default              | Purpose                          |
| -------------------- | -------------------- | -------------------------------- |
| `PORT`               | `3000`               | HTTP port                        |
| `NODE_ENV`           | `development`        | In `production`, JWT_SECRET is required |
| `JWT_SECRET`         | dev fallback         | Token signing secret             |
| `JWT_EXPIRES_IN`     | `1d`                 | Token lifetime                   |
| `DB_HOST`            | `localhost`          | Postgres host                    |
| `DB_PORT`            | `5432`               | Postgres port                    |
| `DB_USER`            | `app`                | Postgres user                    |
| `DB_PASSWORD`        | `app`                | Postgres password                |
| `DB_NAME`            | `docai`              | Postgres database                |
| `SEED_USER_EMAIL`    | `admin@example.com`  | Default user email               |
| `SEED_USER_PASSWORD` | `admin123`           | Default user password            |

## Tests

```bash
npm test
```

The `LoginUser` use case is tested with in-memory fakes — no database, no
bcrypt, no Express. That isolation is the whole point of the architecture.

## API

| Method | Route              | Auth | Description               |
| ------ | ------------------ | ---- | ------------------------- |
| POST   | `/api/auth/login`  | no   | Sign in, sets cookie      |
| POST   | `/api/auth/logout` | no   | Clears the session cookie |
| GET    | `/api/auth/me`     | yes  | Current user              |
| GET    | `/api/health`      | no   | Health check              |
| GET    | `/`                | no   | Login page                |
| GET    | `/dashboard`       | yes  | Dashboard (redirects if not logged in) |
```
