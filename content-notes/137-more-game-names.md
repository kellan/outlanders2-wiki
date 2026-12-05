# More game names in the language picker

Maintainer report (5 December 2026), with a phone screenshot of the home page in German: the biome tiles stayed in English. A full audit of every link on the built site followed.

**Why biomes stayed English.** PR 136 imported only `<key>.Name` rows for buildings and resources. Biome names are `Sandbox.Biome.<id>` (no `.Name` suffix), leader names `Names.Leader.<id>`, need names `Concern.<id>.Name` and level names `Level.<id>.Name`, so none of them were in the file.

**The audit.** Every link in every built page (evidence pages left out), grouped by the kind of page it points to, checked against the picker's data. Before this change, links to biome, leader, need and level pages had no game names at all, and 4,078 links to building and resource pages were plurals or other forms the picker could not match ("Winter Cabins", "loaves of Bread", "an Open Kitchen", "← Fondue"). After it, in German:

| Links to | Swappable | Left in English |
| --- | --- | --- |
| Buildings and plants | 96% of 49,893 | internal work-spot items with no game name (Plate, Axe · Iron, Sapling), "← Building reference" |
| Resources | 99.7% of 22,036 | a few phrases such as "a pair of Boots" |
| Biomes | all six names | — |
| Leaders | all 14 | — |
| Needs | 7 of 8 | Energy (sleep): the game has no name for it; "How Fun works" is the wiki's own phrase |
| Levels | 33% of 63,075 | the online challenges (below) |

**What was added.**
- Research `tools/export_names.py` now exports, per object, the name, plural (`NamePlural`) and counted plural (`WithIconPlural`) for buildings, resources, fields, trees, decorations, plants, tools and animals, plus biome, leader, level and need names and the game's Redux title (`UI.Leaderboard.Redux.Title`, `"[{LevelName}]" Redux` in English, `„[{LevelName}]“ Redux` in German, `[{LevelName}]：リブート` in Japanese). Placeholders (`[Key]`, `{Key.WithIcon}`) are filled in from the same language and `<sprite>` markup removed, so every value is plain text; none are left unresolved. The export grew from 504 names to 388 objects with their forms.
- `scripts/import-names.mjs` maps wiki records to those objects: buildings and plants and resources by localization key, biomes and leaders by the key their name was read from, packaged levels (114 of 133) by their name key, Redux challenges of a packaged level (45) through the Redux title, which must reproduce the wiki's English title exactly, and need pages by a fixed table (Food = Nutrition, Fun = Entertainment, Cooling = Refreshment; Energy has none). The first form's English is always the wiki's page name (the game says "Carrot Field", the page is "Carrot").
- The build maps each page path to its object, leaving out pages behind the spoiler gate, and keeps only names some page uses.
- `page.js` tries every form of an object and swaps the matching one for the same form ("Winter Cabins" → "Winterhütten", "loaves of Bread" → "Laibe Brot"). A name after a count, an English article or a back arrow also swaps ("9 Lehm", "a Bäckerei", "← Brot"); the English article stays, rather than putting a German article inside an English sentence. Arabic names get `dir="rtl"`.
- Search maps any form in any language to the page's English name.

**Still English: online challenges.** Bounty and Original challenges, and the Reduxes of those, take their titles from the `Localization.csv` that comes with each downloaded challenge (research `tools/export_challenge_archive.py` reads only its `en-US` column). Those files are in the game's challenge cache on the maintainer's Mac, not in either repo. Exporting the other language columns from them would cover the rest of the level links; no game services need to be contacted.

**Checked in a browser** at phone width in German: the home page (55 names, all six biomes), Drylands, Chico, Cooling, Heat, Valley Draft and the Winter Cabin page. The challenges directory has nothing to swap, as expected.

**Check:** `scripts/checks/137-more-game-names.mjs`: biome, leader, need, level and Redux names; English first forms equal to the wiki's page names; plural and counted-plural forms; no unresolved placeholders; biome, leader, need and level paths in `lang.json`, and no spoiler pages; every biome link on the home page swappable; the form, prefix and right-to-left handling in `page.js`. `scripts/checks/136-game-names.mjs` was updated for the new `forms` format.
