#!/usr/bin/env bash
# Publish a new app version so installed apps show the "update available" button.
# Usage: publish-version.sh <versionCode> <versionName> <apkUrl> "<notes>"
# Needs CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID in the environment (never commit them).
set -euo pipefail
code="$1"; name="$2"; url="$3"; notes="${4:-}"
cd "$(dirname "$0")/.."
q() { printf "%s" "$1" | sed "s/'/''/g"; }
npx wrangler d1 execute noor-db --remote --command "
INSERT OR REPLACE INTO config(k,v) VALUES ('latest_code','$(q "$code")'),('latest_name','$(q "$name")'),('apk_url','$(q "$url")'),('notes','$(q "$notes")');"
