# Node version: keep in step with .nvmrc.
FROM node:24-bookworm-slim

# workerd (wrangler's local runtime) needs the CA certificates;
# better-sqlite3 is compiled on install (python3, make, g++).
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates git python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

ENV NUXT_TELEMETRY_DISABLED=1 WRANGLER_SEND_METRICS=false

COPY entrypoint.sh /usr/local/bin/site-entrypoint
RUN chmod +x /usr/local/bin/site-entrypoint

WORKDIR /workspace
EXPOSE 3000
ENTRYPOINT ["site-entrypoint"]
