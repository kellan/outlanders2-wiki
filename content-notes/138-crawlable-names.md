# Game names crawlable by search engines and bots

Maintainer request (5 December 2026): "Can you make it so that a crawler or bot can find all this content", following PRs 136 and 137 (the language picker).

**Why they weren't findable.** The picker swaps names in the browser from `lang.json`, after a reader picks a language, so a crawler reading the HTML saw only English. The names on each object page sat in a hidden `data-names` attribute for the wiki's own search, which crawlers ignore.

**What was added.**
- `/names/` and one page per language (`/names/de/`, `/names/fr-ca/`, `/names/ar/`, …: 14 pages). Each is plain static HTML: a table per group (Buildings, Plants, Resources and food, Biomes, Leaders, Needs, Levels, Redux challenges) with the English name linking to its page and the game's name in a cell carrying `lang` (and `dir="rtl"` for Arabic). 399 rows each. Pages behind the spoiler gate are left out, the same rule as `lang.json`. The Canadian French page falls back to the French name where the game has no separate one. Titles read "Names in German · Deutsch" so an English search for "German names" and a German reader both recognise the page.
- Object pages (buildings, plants, resources, biomes, leaders, needs, levels with a game name) now carry a JSON-LD `Thing` as the page's `mainEntity`, with `name` the English page name and `alternateName` the game's name in every language (Bakery: Bäckerei, Panadería, Boulangerie, …, パン屋, 麵包坊).
- `sitemap.xml` lists the 15 pages; `llms.txt` links the index under Sections and has a "Game names in other languages" group with the 14 language pages.
- A "Game names in other languages" link in every page's footer, so the pages are reachable by following links, not only through the sitemap.
- `scripts/import-names.mjs` gives each language its English name (`english`) for page titles.

**Not changed.** Pages stay in English; these are names the game ships, not translated wiki text, so no `hreflang` alternates were added. The wiki's own search already finds pages by a name in any Latin or Cyrillic language (PR 136); Japanese, Korean, Chinese and Arabic names work through the search page's name lookup, as before. Online challenge titles are still English only, for the reason in the PR 137 notes.

**Checked in a browser** at phone width: the index, German and Arabic pages.

**Check:** `scripts/checks/138-crawlable-names.mjs`: the index and 14 language pages exist and are linked; German, Arabic, Japanese and Canadian French rows; every row links a published, non-spoiler page; the footer link; the JSON-LD `Thing` and its `alternateName` on a building and a biome page; 15 sitemap entries; the `llms.txt` section and its 14 links.
