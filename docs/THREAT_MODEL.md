# Threat Model

## Assets

- Indexed document content and snippets.
- Upload batches, crawl results, embedding vectors.
- Index generations, jobs, configuration, and admin credentials.

## Trust boundaries

- Browser → Next.js same-origin proxy → private Flask backend.
- Users → upload/crawl inputs.
- Crawler → arbitrary internet hosts.
- Operators → host filesystem, Docker volumes, environment secrets.

## Primary threats and controls

| Threat | Controls |
|---|---|
| Arbitrary server-file indexing | Opaque upload IDs, upload-root containment, no client paths |
| Path traversal / symlink escape | Canonical path checks, deterministic blob names |
| CSRF on mutations | Same-origin proxy, `PUBLIC_ORIGIN` check when auth is enabled |
| Credential theft | Werkzeug password hashes, constant-time username compare, no secrets in logs |
| Resource exhaustion | Request/file/corpus limits, rate limiting, streaming uploads |
| SSRF from crawler | Disabled by default, allowlist, private-IP/redirect/DNS checks |
| Information disclosure in logs | Structured logs omit queries, content, credentials and paths |
| Malicious documents | Parser limits, no `dangerouslySetInnerHTML`, plain-text document responses |
| Supply-chain compromise | Pinned dependencies, lockfiles, image SBOM/provenance in release workflow, secret scanning |

## Residual risks

- Optional HTTP Basic auth is not a substitute for TLS termination. Public deployments must put HTTPS in front.
- Single-worker in-process state limits horizontal scaling; do not run multiple backend replicas against one SQLite generation.
- Hashing embeddings are not semantic; enabling the optional model increases disk, memory and startup cost.
- Local single-user mode assumes the host and Docker volume are trusted.

## Reporting

Follow `SECURITY.md`. Do not open public issues for exploitable vulnerabilities.
