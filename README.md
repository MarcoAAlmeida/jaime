# jaime

The site at **[jaime.stream](https://jaime.stream)**: side projects built
with AI. Small games, music experiments, and notes on how they came
together.

Nuxt 4 and Nuxt UI on a Cloudflare Worker, with D1 for content and data.

## Run it locally

You need [Docker](https://docs.docker.com/get-started/get-docker/) and,
for the short commands, [just](https://github.com/casey/just).

```sh
git clone https://github.com/MarcoAAlmeida/jaime.git
cd jaime
just up
```

Open <http://localhost:3000>. The first start takes a few minutes while
packages install (`just logs` shows progress). Edit files in your clone
and the site picks them up.

| Command | What it does |
| --- | --- |
| `just up [service]` | Build and start |
| `just down [service]` | Stop |
| `just logs [service]` | Follow the logs |
| `just ps` | Show what is running |
| `just sh [service]` | Open a shell inside a service (default: `site`) |
| `just reset` | Wipe the local database and packages, to start clean |

Without `just`, run the same thing with Docker:
`docker compose -f localdev/docker-compose.yaml up`.

## How localdev works

```
localdev/
  docker-compose.yaml   all services
  .env.example          parameters and their defaults
  site/                 one folder per service: Dockerfile and assets
```

- Your clone is mounted into the container. Packages and the local
  database stay in Docker volumes, apart from your files.
- No accounts or keys needed. To change a port or another parameter, copy
  `localdev/.env.example` to `localdev/.env`.

## More

- [`AGENTS.md`](./AGENTS.md): conventions, tests and deploys. Every push
  to `main` deploys the site.
- [`docs/index.md`](./docs/index.md): background docs and the roadmap.
