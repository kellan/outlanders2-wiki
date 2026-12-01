# Game names in other languages

Maintainer request (29 November 2026), after a player asked for the wiki in German because they don't always remember the English building names. The maintainer chose to start with the names, and the player replied that German building names are everything they need. Full page translation is left for later.

**Source.** The game ships its own translations. Research `tools/export_names.py` reads the localization CSV TextAssets in the version 32 (257) `resources.assets` (50 tables, header `Key,Notes,en-US,es-ES,it-IT,fr-FR,fr-CA,de-DE,pt-PT,zh-Hant,zh-Hans,ja-JP,ko-KR,tr-TR,ru-RU,en-AU,en-GB,nl-NL,ar`). Each table is a length-prefixed string, so the four bytes before the header give its length. It keeps every `<key>.Name` row: 504 names, in research `data/names-32-257.json`.

**What the wiki keeps.** `scripts/import-names.mjs` keeps only the localization keys of records the wiki already has (`content/buildings`, `content/resources`): 173 of 199 keys have a `.Name` row, all 173 filled in every language. So the file adds no object the wiki doesn't already name in English. Each row also carries `en`, the wiki's own page name (Field.Carrot is "Carrot" here and "Carrot Field" in the game), for search.

- **Languages:** the 13 the game has besides English. The two English variants are left out (they differ from US English only in spelling). Canadian French is shown only where it differs from French: 16 of the 173 names, such as the Giant Wheel (Grande roue / Roue géante).
- **Pages:** a "Names in other languages" section on building, plant and resource pages (food pages are resource pages), placed after the level links. Each name has its `lang` attribute; Arabic is `dir="rtl"`. Language labels are each language's own name for itself.
- **Search:** Pagefind indexes the site as English (`forceLanguage:'en'`). That keeps Latin and Cyrillic names (Bäckerei, Boulangerie, Пекарня find the Bakery) but drops Japanese, Chinese, Korean and Arabic text. Checked in a browser: パン屋, 面包店, 빵집 and المخبز found nothing. So the search page loads `data/names.json` and, through Pagefind UI's `processTerm`, swaps a typed name for the page's English name: an exact match in any language, or for those scripts the shortest name containing what was typed (パン finds Bread). After the change all four find the Bakery.
- **Spoilers:** the section sits on the object's own page, so pages behind the spoiler gate stay behind it. `names.json` holds the same objects `rules.json` already names in English.

**On a new release:** rerun research `tools/export_names.py` on the new snapshot, then `node scripts/import-names.mjs <export> "<version>"`.

**Check:** `scripts/checks/136-game-names.mjs`: data limited to wiki keys with English names, fr-CA only where it differs, the section on building, plant, food and tree pages with `lang`/`dir`, the search page text, and the name-to-English mapping for Japanese, Chinese, Korean, Arabic and German.
