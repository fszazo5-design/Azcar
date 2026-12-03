# Noor backend (Cloudflare Worker + D1)

Account: fszazo5 Cloudflare account only. Never deploy this to any other account.

- `schema.sql`: D1 tables (reciters, adhkar, stories, story_text, config).
- `scripts/build-seed.py`: reciters and morning adhkar seed (public sources).
- `scripts/build-stories.py` + `stories-def.json`: builds the stories seed from a local text export. The text itself is not committed.
- `src/index.js`: API. `GET /api/reciters`, `/api/adhkar/morning`, `/api/stories`, `/api/stories/:id`, `POST /ota/updates`.
- Deploy: `CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler deploy`. No secrets are stored in the repo.

OTA: the app asks `/ota/updates`; the Worker reads `ota.json` from the `ota-latest` GitHub release (written by the CI `ota` job on every push to main) and answers in the updater's format.
