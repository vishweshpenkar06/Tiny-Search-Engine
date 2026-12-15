# Contributing

## Development setup

```
cd backend && python3 -m pip install -r requirements.txt && python3 app.py
npm ci && npm run dev
```

Docker alternative:

```
docker compose up --build
```

## Before opening a PR

Run the same gates as CI:

```
python3 -m compileall -q backend eval benchmarks scripts
cd backend && python3 -m unittest discover -s tests -v
npm run lint && npm run typecheck && npm run build
docker compose config -q
docker compose -f docker-compose.release.yml config -q
```

## Ranking changes

Any ranking, analyzer, embedding or fusion change must:

1. Tune only on the `dev` split in `eval/queries.jsonl`.
2. Report held-out `test` nDCG@10, MRR, Recall@10 and latency in `eval/RESULTS.md`.
3. Avoid claiming improvement below 0.02 nDCG without confidence intervals.

## Style

- Keep changes small and focused.
- Do not add comments unless the code cannot explain itself.
- Do not commit secrets, generated corpora, databases, uploads or model weights.
- Keep public API changes documented in `docs/API.md`.
