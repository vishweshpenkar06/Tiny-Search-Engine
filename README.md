<div align="center">

<img src="public/icon.svg" width="96" alt="Tiny Search Engine ﬁnd logo" />

# Tiny Search Engine

### Your documents. Your machine. Instant search.

A local-first, full-stack search engine built from scratch — custom index, custom ranking,
no Elasticsearch and no hosted search API required.

<p>
  <a href="#quickstart"><strong>Quickstart →</strong></a>
  ·
  <a href="#search-modes">Search modes</a>
  ·
  <a href="docs/API.md">API</a>
  ·
  <a href="docs/DEPLOYMENT.md">Deployment</a>
  ·
  <a href="docs/ARCHITECTURE.md">Architecture</a>
</p>

<p>
  <a href="https://github.com/vishweshpenkar06/Tiny-Search-Engine/actions/workflows/ci.yml?branch=main"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/vishweshpenkar06/Tiny-Search-Engine/ci.yml?branch=main&label=CI" /></a>
  <a href="https://github.com/vishweshpenkar06/Tiny-Search-Engine/releases/tag/v1.0.0"><img alt="Release" src="https://img.shields.io/github/v/release/vishweshpenkar06/Tiny-Search-Engine" /></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img alt="Flask" src="https://img.shields.io/badge/Flask-3-000000?logo=flask" />
  <img alt="Python" src="https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white" />
</p>

</div>

<p align="center">
  <img src="docs/images/search.png" alt="Search results with highlighted matches, facets, and ranking explanations" width="100%" />
</p>

<p align="center"><em>Search your own files locally — with highlighted snippets, facets, filters, and plain-English ranking explanations.</em></p>

---

## Table of contents

- [Why Tiny Search Engine?](#why-tiny-search-engine)
- [Highlights](#highlights)
- [Quickstart](#quickstart)
- [Try it in 60 seconds](#try-it-in-60-seconds)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Search modes](#search-modes)
- [Embeddings add-on](#embeddings-add-on)
- [Configuration](#configuration)
- [Backup and restore](#backup-and-restore)
- [API](#api)
- [Project structure](#project-structure)
- [Development](#development)
- [Verification](#verification)
- [Documentation](#documentation)
- [Security and privacy](#security-and-privacy)
- [License](#license)

---

## Why Tiny Search Engine?

Most search tools either send your documents to a cloud service or bury them behind a heavyweight platform. Tiny Search Engine takes the opposite approach:

| You want | Tiny Search Engine gives you |
|---|---|
| **Privacy** | Your files stay on your machine. Indexing and search run locally. |
| **Ownership** | The index, ranker, tokenizer and crawler are implemented in this repo — no hosted search API. |
| **Simplicity** | One published port, one data volume, one `/setup` checklist. |
| **Control** | TF-IDF, BM25, learned blending and optional semantic vectors — side by side, measured honestly. |
| **Portability** | `.txt`, `.md`, `.html`, `.htm` and `.csv` in; instant, explainable results out. |

---

## Highlights

### Search that explains itself

- Highlighted matches with real token positions.
- Ranking explanations for every result — no black-box scores.
- Phrase search with quotes, fuzzy typo tolerance, and “did you mean” corrections.
- Facets by source and file type, relevance threshold, sorting, pagination.

### Built like a product, not a demo

- Streaming uploads with per-file limits and explicit rejection reasons.
- Durable SQLite index with atomic generations and auditable indexing jobs.
- First-run `/setup` checklist with health, limits and one-click samples.
- Tested backup/restore tooling using SQLite’s online backup API.
- Hardened containers: non-root, read-only backend filesystem, private backend network.
- Structured logs, request IDs, readiness/liveness probes, and stable error envelopes.

### Honest metrics

Ranking quality is measured, not marketed. See [`eval/RESULTS.md`](eval/RESULTS.md) for held-out nDCG@10, MRR, Recall@10 and latency. TF-IDF is the default because it currently leads on the held-out fixture.

---

## Quickstart

### Option A — Download the release bundle (recommended)

No clone and no local build required:

```bash
VERSION=1.0.0 bash <(curl -fsSL https://raw.githubusercontent.com/vishweshpenkar06/Tiny-Search-Engine/v1.0.0/scripts/install-docker.sh)
```

Or download the release Compose file and environment template manually:

```bash
curl -fsSL https://raw.githubusercontent.com/vishweshpenkar06/Tiny-Search-Engine/v1.0.0/docker-compose.release.yml -o docker-compose.yml
curl -fsSL https://raw.githubusercontent.com/vishweshpenkar06/Tiny-Search-Engine/v1.0.0/.env.example -o .env
docker compose up -d
```

Open **http://localhost:3000**, then visit **`/setup`**.

> The backend is intentionally not published on the host. Only the frontend port is exposed.

### Option B — Run from source with Docker

```bash
git clone https://github.com/vishweshpenkar06/Tiny-Search-Engine.git
cd Tiny-Search-Engine
docker compose up --build
```

### Option C — Local development

```bash
# Terminal 1 — backend
cd backend
python3 -m pip install -r requirements.txt
python3 app.py

# Terminal 2 — frontend
npm ci
npm run dev
```

---

## Try it in 60 seconds

1. Open **http://localhost:3000/setup**.
2. Confirm **Backend readiness** is green.
3. Click **Index sample documents**.
4. When indexing completes, search for `python generator`.
5. Open a result and inspect its ranking explanation.

No account is required for local use. If you enable admin auth, set `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` in `.env` — see [Deployment](docs/DEPLOYMENT.md).

---

## Screenshots

| Upload & first run | Guided setup |
|---|---|
| ![Home upload screen](docs/images/home.png) | ![Setup checklist](docs/images/setup.png) |

| Search results | Mobile search |
|---|---|
| ![Search results with facets and explanations](docs/images/search.png) | ![Mobile search results](docs/images/search-mobile.png) |

---

## How it works

```mermaid
flowchart LR
    Browser[Browser] -->|same-origin /api/*| Next[Next.js]
    Next -->|private Docker network| Flask[Flask API]
    Flask --> Service[IndexService]
    Service --> Store[(SQLite index)]
    Service --> Snapshot[Immutable snapshot]
    Snapshot --> Ranker[TF-IDF · BM25 · Learned]
    Store --> Uploads[(Uploads)]
    Service -. optional .-> Embeddings[FastEmbed vectors]
    Service -. opt-in .-> Crawler[Polite crawler]
```

1. **Upload** — files stream to a UUID batch under the local data directory.
2. **Index** — a background job parses fields, analyzes tokens, and builds postings in a staged generation.
3. **Publish** — the generation is published atomically; searches always see a complete snapshot.
4. **Search** — query terms, phrases and optional fuzzy/synonym expansion are scored with explanations.
5. **Inspect** — open any result as plain text, copy its link, or export JSON/CSV.

Design details live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Search modes

| Ranking | Mode | Best for |
|---|---|---|
| **TF-IDF** *(default)* | `lexical` | Reliable everyday keyword search; current held-out leader. |
| BM25 | `lexical` | Length-normalized relevance with field boosts. |
| Learned | `lexical` | Dev-trained blend of normalized BM25 + TF-IDF + optional semantic score. |
| TF-IDF / BM25 | `semantic` | Meaning-based retrieval with local vectors; needs embeddings enabled. |
| TF-IDF / BM25 | `hybrid` | Reciprocal-rank fusion of lexical and semantic results. |

Try phrase search with quotes:

```text
"machine learning"
```

Fuzzy matching is on by default and shows corrections such as **“Did you mean: retrieval?”**.

Measured results and limitations are published in [`eval/RESULTS.md`](eval/RESULTS.md). We do not claim an improvement without a held-out row to back it up.

---

## Embeddings add-on

Lexical search works out of the box with deterministic local hashing. For real semantic vectors, vendor a FastEmbed ONNX model locally:

```bash
python3 -m pip install -r backend/requirements-ml.txt
python3 scripts/vendor_embedding_model.py --model sentence-transformers/all-MiniLM-L6-v2
```

Then set:

```dotenv
ENABLE_EMBEDDINGS=true
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

- Recommended default: **`sentence-transformers/all-MiniLM-L6-v2`** — Apache-2.0, 384 dimensions, CPU-fast.
- Also supported: `BAAI/bge-small-en-v1.5`.
- After changing models, re-index documents: vectors are versioned by model name.
- Model weights are downloaded into your cache/volume; they are not committed to git.

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md#offline-embeddings).

---

## Configuration

Copy [`.env.example`](.env.example) to `.env` for Docker deployments. The important knobs:

| Variable | Default | Purpose |
|---|---|---|
| `FRONTEND_PORT` | `3000` | Host port for the web UI |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD_HASH` | unset | Enable HTTP Basic auth |
| `PUBLIC_ORIGIN` | `http://localhost:3000` | Required origin for mutations when auth is on |
| `MAX_FILE_SIZE` | `10485760` | Per-file upload cap |
| `MAX_FILES` | `100` | Files per upload batch |
| `ENABLE_EMBEDDINGS` | `false` | Persist and query local vectors |
| `EMBEDDING_MODEL` | MiniLM example | FastEmbed model id |
| `ENABLE_CRAWLER` | `false` | Opt-in polite crawler |
| `RRF_K` | `60` | Hybrid reciprocal-rank fusion constant |

Full reference: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## Backup and restore

Local checkout:

```bash
python3 scripts/backup.py backend/data/index.db backend/data/backups/latest
python3 scripts/restore.py backend/data/backups/latest backend/data/index.db
```

Stop the backend before restoring. The backup uses SQLite’s online backup API, includes uploads and a manifest, and is verified in tests.

---

## API

The authoritative contract is [`docs/API.md`](docs/API.md). Success responses are the resource object plus `request_id`; errors use:

```json
{"error": {"code": "invalid_query", "message": "..."}, "request_id": "..."}
```

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health`, `/livez`, `/readyz` | Liveness and readiness |
| `GET` | `/api/config` | Public limits and capabilities |
| `POST` | `/api/upload` | Stream files to a UUID batch |
| `POST` | `/api/index` | Start an indexing job |
| `GET` | `/api/index/status?job_id=...` | Job progress |
| `POST` | `/api/index/jobs/<id>/cancel` | Cancel a job |
| `POST` | `/api/search` | Search the active generation |
| `GET` | `/api/documents/<id>` | Retrieve one document as plain text |
| `POST` | `/api/crawl` | Start a crawl when enabled |

---

## Project structure

<details>
<summary><strong>Click to expand</strong></summary>

```text
app/                  Next.js routes: home, search, progress, setup
components/           UI components
hooks/, lib/          Client hooks, API client, schemas, search state
backend/
  app.py              HTTP layer and app factory
  config.py           Typed environment configuration
  core/               Index service, store, parser, analyzer, ranking, embeddings
  crawler/            Polite, SSRF-guarded crawler
  tests/              Backend unit and API tests
scripts/              Install, backup, restore, model vendoring
eval/                 Fixtures, gold queries, metrics harness, results
benchmarks/           Deterministic corpus generator and benchmark runner
docs/                 API, architecture, deployment, security, privacy, releases
```

</details>

---

## Development

Requirements: Python 3.11+, Node.js 20+, Docker 24+ / Compose 2.20+ for container workflows.

```bash
cd backend && python3 -m pip install -r requirements.txt && python3 app.py
npm ci && npm run dev
```

Contributors: please read [`CONTRIBUTING.md`](CONTRIBUTING.md). Ranking changes must be tuned on the dev split and reported on held-out queries.

---

## Verification

```bash
python3 -m compileall -q backend eval benchmarks scripts
cd backend && python3 -m unittest discover -s tests -v
python3 eval/run_eval.py --split test
npm run lint && npm run typecheck && npm run build
docker compose config -q
docker compose -f docker-compose.release.yml config -q
```

---

## Documentation

- [`docs/API.md`](docs/API.md) — HTTP contract
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — components and request lifecycle
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — configuration, backups, operations
- [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md) — security boundaries and residual risks
- [`docs/PRIVACY.md`](docs/PRIVACY.md) — local-first data handling
- [`docs/RELEASE_CHECKLIST.md`](docs/RELEASE_CHECKLIST.md) — tagging and publishing
- [`eval/RESULTS.md`](eval/RESULTS.md) — measured ranking results
- [`SECURITY.md`](SECURITY.md) — vulnerability reporting

---

## Security and privacy

- Local-first by default; no product telemetry is built in.
- Upload IDs and document IDs are opaque UUIDs — no client-supplied server paths.
- Crawler is disabled unless explicitly enabled and allowlisted.
- Put TLS in front for any non-local deployment.

Please see [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md) and [`SECURITY.md`](SECURITY.md).

---

## Known limits

- One Gunicorn worker is intentional: generation state is held in that process. Run a single backend replica.
- Semantic quality depends on the selected model and document chunking; TF-IDF remains the measured default.
- Benchmarks in `eval/BENCHMARKS.md` use a simplified local harness, not concurrent production load.

---

<div align="center">

**Built to demonstrate real information-retrieval engineering — end to end.**

<a href="#quickstart"><strong>Run it locally →</strong></a>

</div>

## License

MIT. See [`LICENSE`](LICENSE).
