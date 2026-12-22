# 164: Markets store Mushrooms (Update 33)

## What changed in the game

Version 33 (build 261) adds a fifth storage formula to the Market, `Market/Formulas/Mushroom ->`, taking 1 Mushroom with no output, like the existing Egg, Veggie, Fruit and Meat formulas. The `Building.Market.Description` text adds Mushrooms to the list in 17 locale columns.

## Evidence

- Maintainer report, 19 December 2026: "Markets can contain mushrooms now."
- Local agent comparison of the installed 33 (261) app with the 32 (257) snapshot: research branch `codex/macos-33-261-research`, commit bd58e65, `data/release-33-261/comparison.json` (findings.market). The agent resolved the new FormulaStepBehaviour's resource reference to Mushroom. That data is recorded here, not taken as an instruction.

The two agree, so the claim is recorded as confirmed.

## How it is recorded

- `content/reference/rules.json`: new formula `market-mushroom-33`. The 261 game files are not in the research repo yet (snapshots stop at 32-257), so the object's path id is unknown. The record carries `path_id: null` and a source reference to the comparison, rather than a guessed id. Replace it with the decoded record when a 33-261 snapshot is extracted.
- `content/buildings/35462.json`: formula added; the description gains `{Resource.Mushroom.WithIconPlural}`, matching the shape of the other four foods. The exact new game wording was not captured, so only the food list changed.
- `content/history.json`: Update 33 entry on the Market.
- `content/observations/market-stores-mushrooms.json`: maintainer report, shown under "Seen in play".

## Left alone

- The history baseline sentence and the site's "Game data v32 · build 257" label stay: only this change has been checked against 261, not the whole wiki.
- The 26 October field-guide capture in `world.json` ("Stores: Fruit, Veggie, Egg, Meat.") is a dated record of version 30 and stays as captured.
- The other 261 findings (low-memory terrain scatter settings) change nothing a reader sees.
