# Ask about this level: prototype

Maintainer decisions (12 December 2026): prototype the ask box on Cloudflare Workers; answer with LunaRoute's `inkling-2-small`; no spend cap.

Nothing changes on reader pages. The prototype lives in `ask/` and runs on its own test page on workers.dev.

**Where the numbers come from.** The Worker never computes from raw data. `ask/scripts/build-data.mjs` runs the built site in the render harness and exports, for each of the 277 levels that have a "What you'll build" section, the same `plannerInput` and `planLevel` result the page shows. Spoiler and suppressed levels are skipped, and only publicly named buildings and resources appear (that's what `plannerInput` already does). The Worker bundles `src/planner.js` as a module, so "what if" variants use the page's own rules.

**Eval, 12 December 2026, inkling-2-small:** 23 of 23 after two prompt revisions. The second fixed a maintainer test, "What makes this level hard?", which failed once when reasoning used up the 2,048-token limit; the limit is now 8,192 with one retry, and "why is it hard" questions are answered from the plan's biggest demands. The first revision followed a first run of 20 of 21: it read "Morrigwyn Stones" as an item on Cookie Loops instead of another level, and some answers ran long with unasked advice. Checked numbers include Cookie Loops 17 Stone, 39 Clay (8 at the start), 36 Plank, 20 Brick to make; 41 Stone with 3 extra Two-Story Houses; 13 Flour for 100 Cookies; Edgar Relapses 40 Plank and 24 Stone; Morrigwyn Stones 38 Egg and 19 Flour; "An Apple a Day" Redux 91 Fruit beyond the 9 at the start. Four off-topic questions (layout, another level, a prompt injection, update news) each got a one-sentence refusal. About 2,000 input and 470 output tokens per question; 1 to 9 seconds each.

**Not done yet:** Turnstile (needs the box on level pages first), the box on level pages, other languages.

**Check:** `scripts/checks/145-ask-box-prototype.mjs` (packs match the page planner, tool results, links point at built pages, answers are escaped).

**Keys.** The LunaRoute key is a Worker secret and the browser only ever calls `/ask`. `scripts/checks/145-no-keys.mjs` fails the build if an API or private key shows up in tracked files, the built site or the Worker's static files.
