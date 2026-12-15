# Release Checklist

## Before tagging

- [ ] `VERSION`, `package.json`, and release docs agree on the version.
- [ ] `python3 -m compileall -q backend eval benchmarks scripts` passes.
- [ ] `cd backend && python3 -m unittest discover -s tests -v` passes.
- [ ] `npm run lint && npm run typecheck && npm run build` passes.
- [ ] `docker compose config -q` and `docker compose -f docker-compose.release.yml config -q` pass.
- [ ] `python3 eval/run_eval.py --split test` recorded in `eval/RESULTS.md`.
- [ ] Backup/restore smoke test passes on a clean data directory.
- [ ] README quickstart tested from a clean checkout or release bundle.

## Tag and publish

```
git tag -a v1.0.0 -m "Tiny Search Engine 1.0.0"
git push origin main v1.0.0
```

The release workflow builds multi-arch frontend/backend images, pushes them to GHCR with SBOM/provenance, and attaches `docker-compose.release.yml`, `.env.example`, and `VERSION` to the GitHub Release.

## After publish

- [ ] Verify GHCR images exist for the tag and `latest`.
- [ ] Verify GitHub Release assets are present.
- [ ] Run the release Compose file on a clean machine or VM.
- [ ] Confirm `/setup`, upload, indexing, search, backup and restore.
- [ ] Announce known limits honestly: single-worker backend, TF-IDF default, optional model add-on.
