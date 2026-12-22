# 165: Unused buildings on the Spoilers page

## What was added

A short "Unused buildings in the files" part at the end of the Spoilers page, before the note on how release status is judged. It lists the Blacksmith, the Foundry and the Dairy Farm with plain descriptions of their recipes. The Dairy Farm was added on 22 December 2026 at the maintainer's request; its page stays hidden (PR 63). The maintainer chose this placement on 22 December 2026, over a separate page or leaving them out.

They sit on the Spoilers page, apart from the tournament seasons, because they are cut content rather than signs of an update. The copy says so.

## Evidence (32, build 257 game files)

- The resource index (`globalgamemanagers` ResourceManager) lists the prefabs as `tests/old/test blacksmith` and `tests/old/test foundry`, next to `tests/old/test dairy farm`. The Dairy Farm page was already removed as test-only in PR 63; the other two never had pages because the building export only reads `content/buildings/`.
- Neither building has a `Building.Blacksmith` or `Building.Foundry` name or description in the game text, and none of their resources or iron tools have English names.
- Their `SerializedKeyBehaviour.MinGameVersion` values are all 0. Gated content starts at 12, but test prefabs need no gate, so this does not date them.
- The Boot Maker (gate 16) contains a full copy of the Blacksmith subtree (`Boot Maker/Blacksmith/Formula Steps/...`), so the Blacksmith predates Update 16. This is the basis for "the Blacksmith dates from before Update 16". Nothing dates the Foundry or the Dairy Farm as firmly, so the page gives no date for them.
- The recipes come from the decoded formulas in `content/reference/rules.json` (hierarchy paths `Blacksmith/...` and `Foundry/...`): 3 Stick -> IronFire; Iron -> IronAxeHead / IronHammerHead / IronScytheHead; Stick + head -> Axe/Hammer/Scythe - Iron; Small Rock -> RockDust; 3 RockDust + 2 Stick -> FoundryFire -> IronInOven -> Iron. The empty-output IronFire step (the fire burning) is not listed.
- Dairy Farm (`content/buildings/105746.json`, path `content/buildings/dairy farm/dairyfarm`, also `tests/old/test dairy farm`): formula 290640 makes 1 Milk from no inputs, 4 workers, no game text. In the game, Milk comes from the Cheese Maker's own `-> Milk` step and the cows (`Cow Adult/Formula/ -> Milk`).
- The recipes were in the 30 (254) data the rules export was built from, so all three are present in every version we hold (30, 31, 32).

## How it is recorded

- `content/spoilers.json`: `unused_buildings`, with hand-written reader text, because the game gives these items no names. `last_updated` moves to 2026-12-22.
- `scripts/compile-content.mjs` checks each entry is complete, that the game files still have recipes under its root, and that it has no building page of its own.

Other leftovers in the same folders (a canoe, paddle and pallet under `content/environment/tools`, the foundry tray) are props, not buildings, and are not listed.
