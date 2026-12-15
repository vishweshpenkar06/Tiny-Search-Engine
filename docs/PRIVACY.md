# Privacy

Tiny Search Engine is local-first by default.

## What stays on your machine

- Uploaded files, parsed text, indexes, jobs and backups are stored under your configured data directory or Docker volume.
- Search runs against your local backend. No hosted search API is required.
- Logs intentionally avoid query text, document content, credentials and absolute paths.

## Optional network features

- Crawling is disabled unless you enable it. Crawled pages, URLs and snippets are stored in your index like uploads.
- Embedding model downloads happen only when you vendor a model with `scripts/vendor_embedding_model.py`.
- Container image pulls and release downloads contact GitHub/GHCR at install or update time.

## Telemetry

There is no built-in product analytics or telemetry. Browser errors may still be sent to registries by infrastructure you deploy yourself (reverse proxy, hosting platform, Docker Hub/GHCR metadata).

## Deleting your data

Stop the backend, then remove the data directory or Docker volume. For backups created by `scripts/backup.py`, delete the backup directory as well. Deleting the volume deletes the index and uploads in that volume.

## Operators

If you expose the app to other people, publish your own privacy policy covering retention, backups, logs, subprocessors and deletion requests. This file is an engineering summary, not legal advice.
