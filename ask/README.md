# Ask about this level (prototype)

A Cloudflare Worker that answers planning questions about one level, using the same planner code and level data as the wiki's "What you'll build" section. Design: `docs/superpowers/specs/2026-12-12-level-planner-agent-design.md`.

- `scripts/build-data.mjs`: run after `npm run build` at the repo root. Writes `public/levels/<level id>.json`, `public/index.json` and `src/planner.gen.js` (all generated, not committed).
- `src/agent.js`: tools, system prompt, tool loop, answer rendering.
- `src/index.js`: the Worker. `POST /ask` with `{level, question}` returns `{html}` or `{error}`. Everything else is served from `public/` (the test page at `/`).
- `eval/`: 21 questions with answers checked against the planner.

The model is set in `wrangler.jsonc` (`MODEL`, `LLM_BASE_URL`); the key is a Worker secret.

```sh
npm ci
npm run data
npx wrangler secret put LUNAROUTE_API_KEY   # once
npm run deploy
LUNAROUTE_API_KEY=... NODE_USE_ENV_PROXY=1 npm run eval   # NODE_USE_ENV_PROXY only behind a proxy
```
