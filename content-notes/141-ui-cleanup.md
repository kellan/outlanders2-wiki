# UI cleanup

Maintainer request (8 December 2026): fix the findings of a review for generated-looking UI, starting with internal names and file language leaking onto reader pages.

**Internal names.** Production steps showed step states and containers by their internal names (KitchenFire, GrowingSapling, BeerEmpty, HunterTrap Full, Expedition Crate Variant_DriedMeat, SeedBag). A `gameLabel()` helper in `src/app.js` spaces them out ("Kitchen Fire", "Hunter Trap (full)", "Expedition Crate (Dried Meat)", "Seed Bag") wherever the game has no display name for them. Reused containers are no longer named; the recipe says "(containers come back for reuse)". The Mirror's objective (condition `UseSocialSpot`, no game template) now reads "Have villagers visit the Ritual of Hidden Light 150 times."; Tournament boosts are spaced ("Hydration Boost").

**File language and provenance.** Removed from reader pages: "Counted from the map file", "in file order, not necessarily the order workers follow", "Checked against the in-game field guide" / "(field guide)" labels, the per-page "Game data v32 · build 257" line (the sidebar still shows the version, and the bottom "Sources & research notes for this page" link stays), "building definitions" on the home page, "meaning unverified" on the Coat heat row, "(stored on its eating spot)" and "amount not stored", "No effect description recovered" on leaders, "Biome: Not recorded", and the About page's "Traceable by design" and hosting paragraphs (hosting is in the README). "From the production steps … not the field guide's" became "Over a full cycle: counting every step, a full cycle turns 5 Flour + 4 Stick into 40 Bread."

**Research notes off reader pages.** Observation notes ("Seen in play" on object pages, the Tournament page's observations) printed research text on reader pages, including BuildSiteBuilderBehaviour, GrowingSapling, StrogMix and "stored under the internal key". They are now `details.source` blocks, so they move to the page's research notes; mechanics pages have no research page, so there they drop out of the HTML and stay in `content/observations/`. The births page's "Where this comes from" (game code names) is handled the same way. Two StrogMix mentions in reader prose (food production, history entry for Update 32) were reworded. The Tournament page's "Recovered game text" and "Live · gameplay test" tags are gone; the live state is in the observations.

**Level pages.** The "Starting objects & resources" table (raw prefab counts, e.g. "Spawn 30 Adults") is removed; Starting conditions already lists villagers, workplaces, stockpile, tools, wild trees, map resources, salvage and visitors. The four stat tiles became one line ("3 main objectives, 1 optional · 85-day limit"). Empty "Buildings…" / "Fields & plants" panels ("No entries in this group.") are omitted, and the placeholder flag icon is gone.

**Chrome.** Removed the eyebrow labels (REFERENCE, BUILDING REFERENCE, LEVEL REFERENCE, PLANT, …; PRODUCTION CHAIN stays, since it tells a chain page from its building page, and the home page's Current challenge label stays), the sidebar "AN OUTLANDERS 2 WIKI" label, the sidebar Sources & research note with its status dot, the top-bar Sources & research link (it is in the menu), the menu glyphs, and the duplicate icon and name at the top of the infobox. Links and the accent are plain blue (light #1f5fbf, dark #8ab4ff) instead of indigo; the active menu item uses a neutral background. On phones the home biome picker is a 3-column grid instead of a cut-off scrolling row.

**Kept.** Game icons, the Field Guide card, tables, the current-challenge countdown, breadcrumbs, maps, dark mode, availability tags (checked by PRs 116 and 124), "Disputed" on the one disputed observation (check 120), and the changelog's past entries.

**Older checks updated** for the new wording: `check-companion.mjs`, `check-reader-pages.mjs`, `check-scenarios.mjs`, 78, 83, 88, 108, 122, 132, 139.

**Checked in a browser** at phone and desktop width, light and dark: home, Bakery, the Bakery and Orchard chains, The Mirror, Izzy.

**Check:** `scripts/checks/141-ui-cleanup.mjs`.
