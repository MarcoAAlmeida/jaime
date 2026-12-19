#!/bin/sh
set -eu

# Install only when package-lock.json changed since the last install.
stamp=node_modules/.localdev-lock
if ! cmp -s package-lock.json "$stamp"; then
  echo "site: installing dependencies (a few minutes the first time)"
  npm ci
  cp package-lock.json "$stamp"
fi

if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "site: no CLOUDFLARE_API_TOKEN, running without @jah's AI bindings"
  unset CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID
  node localdev/site/offline-wrangler-config.mjs
  # wrangler looks for .dev.vars next to its config.
  ln -sf ../.dev.vars .wrangler/.dev.vars
  export NUXT_WRANGLER_CONFIG_PATH=/workspace/.wrangler/offline.json
fi

# `npm run dev` migrates and seeds the local database first.
exec npm run dev -- --host 0.0.0.0 --port 3000
