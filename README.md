# DocAI — Document summarization & Q&A

Node.js app, hexagonal architecture.

- **Part 1** — authentication: a login that lands on a dashboard.
- **Part 2** — **Scan**: upload a `.txt`, `.pdf` or `.docx` document and get an
  AI-generated summary, with a model selector (`gpt-4o` / `gpt-4o-mini`) backed by
  a LiteLLM OpenAI-compatible endpoint.

## Stack

- **Express** — HTTP layer
- **PostgreSQL** — persistence (ready for documents/embeddings later)
- **JWT (httpOnly cookie) + bcryptjs** — authentication
- **multer + pdf-parse + mammoth** — upload and text extraction (txt/pdf/docx)
- **LiteLLM** (OpenAI-compatible, via native `fetch`) — summarization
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
      AiSummarizer.js         # Port (driven) — summarization
      DocumentTextExtractor.js # Port (driven) — text extraction
    use-cases/
      LoginUser.js        # Orchestrates domain + ports
      ScanDocument.js     # Extract text -> summarize
    errors.js
  infrastructure/         # Adapters — the outside world
    config/env.js
    persistence/          # Postgres adapter + schema
    security/             # bcrypt + JWT adapters
    documents/            # File text extractor (txt/pdf/docx)
    ai/                   # LiteLLM summarizer adapter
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
| `LITELLM_BASE_URL`   | `https://javbrain-litellm.up.railway.app` | LiteLLM proxy base URL |
| `LITELLM_API_KEY`    | _(none)_             | **Required for Scan.** In `production` the app refuses to boot without it. |
| `LITELLM_MODEL`      | `gpt-4o-mini`        | Default model when none is selected |

> The selectable models (`gpt-4o`, `gpt-4o-mini`) are defined server-side in
> `src/infrastructure/config/env.js` and exposed via `GET /api/scan/models`.

## Tests

```bash
npm test
```

The `LoginUser` and `ScanDocument` use cases are tested with in-memory fakes — no
database, no bcrypt, no LiteLLM call, no Express. That isolation is the whole point
of the architecture.

## API

| Method | Route              | Auth | Description               |
| ------ | ------------------ | ---- | ------------------------- |
| POST   | `/api/auth/login`  | no   | Sign in, sets cookie      |
| POST   | `/api/auth/logout` | no   | Clears the session cookie |
| GET    | `/api/auth/me`     | yes  | Current user              |
| GET    | `/api/scan/models` | yes  | Selectable AI models      |
| POST   | `/api/scan`        | yes  | Upload a document (`document` field), returns a summary |
| GET    | `/api/health`      | no   | Health check              |
| GET    | `/`                | no   | Login page                |
| GET    | `/dashboard`       | yes  | Dashboard (redirects if not logged in) |

`POST /api/scan` is `multipart/form-data` with a `document` file (`.txt`/`.md`/`.pdf`/`.docx`,
max 10 MB) and an optional `model` field. It responds with
`{ summary, model, filename, charCount }`.
