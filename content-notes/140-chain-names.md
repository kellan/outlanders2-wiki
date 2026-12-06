# Production chain names in the language picker

Maintainer report (6 December 2026): the home page's Production chains box stayed in English with a language picked, "the same problem … we saw with plants" (PR 139).

**Why.** The picker swaps a link when `lang.json` maps its page to a game name. Production chain pages are their own records (`chains/<id>`), so the build never looked them up, though each chain page is a building's chain under that building's id and its heading is the building's name.

**Fix.** The build maps `chains/<id>` to the game names of `buildings/<id>`, leaving out a chain whose own page or building is behind the spoiler gate. 60 chain pages now have names (903 pages in all); every chain page heading equals its building's English name, so the heading swaps too, with the English name shown below it.

**Beer Stand hidden.** The game's tables have no `Building.BeerStand.Name` row, so it had no name in any language. Its internal name is "zBeer Stand", one of the z-prefixed story buildings, and no level places it or offers it on a build list; PR 103 listed Anthology and Sold Out as asking for it, but their objectives are about drinking Beer, not the stand. On the maintainer's call (6 December 2026) its building and chain pages are now hidden like other unused records (`suppressedPages` in `src/app.js`), and it drops out of the directory, the home page and the level-specific list. Checks 103, 104 and `check-companion.mjs` no longer expect its page and now assert it is hidden.

**Still English.** The Banner building is "Tournament Banner" in the game (`FastMode.Props.Banner`), a key family the names export does not read yet; left for now.

**Checked in a browser** in German: the home Production chains box (every name swapped), the Bakery and Foresters' Hub chain pages.

**Check:** `scripts/checks/140-chain-names.mjs`.
