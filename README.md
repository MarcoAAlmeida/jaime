# jaime

**Your dev hangout — live-code, chat, and let @jah keep watch.**

jaime is a browser-based app for multiple people to hang out and chat.
Live at **[jaime.stream](https://jaime.stream)**.

The chat has:

- **@jah**, an AI chat participant — the red lion
- [Strudel](https://strudel.cc) pattern code, live, together in the room
- an ASCII art panel, synced to the music

More panels and features are on the way.

## Run it locally

Needs Node 24.

```sh
npm install
npm run dev
```

`npm test` runs the test suite. Pushes to `main` are tested and
deployed by Cloudflare Workers Builds.

## Under the hood

Nuxt 4 and Nuxt UI on a Cloudflare Worker — Durable Objects for the
rooms, D1 for content and data, Workers AI for `@jah`.

## Project docs

- [`AGENTS.md`](./AGENTS.md) — orientation, conventions, deploy policy
- [`docs/index.md`](./docs/index.md) — background docs and the roadmap
