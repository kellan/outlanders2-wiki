# Plant names link their plant pages

Maintainer report (5 December 2026): plant names weren't getting translated by the language picker.

**Why.** The picker swaps a link's text when the link points to a page it has game names for. All 31 plant pages had names; three places named plants without linking their pages:
- **Home page Plants box.** Plant pages are building records published under `plants/`, and the box asked for `url('plants', id)`, which found no page and fell back to the Plants index. Every plant there linked the index. `url()` now resolves a plant id to its page.
- **Level starting objects.** Maps place grown and wild trees with their own keys (`Tree.Palm`, `Tree.NopalTree`, `Tree.Pine`) where the plant page has the field's key (`Field.PalmTree`), so these rows were plain text, some under prefab names ("BananaTree", "PineTree").
- **Biome Map resources.** The biome rules give only prefab names ("DatePalmTree", "Ash", "Winter Pine", "Halloween Tree") with no key.

**The lookup** (`plantPage` in `src/app.js`): a key matches a plant page's key directly, or `Tree.X` matches `Field.X` / `Field.XTree`. A name without a key takes the key levels give the same prefab (so "Jungle Tree" is `Field.JungleTree`, the wiki's Jungle Bush, and "Halloween Tree" is `Tree.DeadTree`, the Dead Tree), and otherwise matches a plant page name ignoring spaces and case, with "Tree" added ("Ash" → Ash Tree) or "Plant" dropped ("WheatPlant" → Wheat). A key that matches no plant links nothing. Rows show the plant page's name.

**Left as they are.** Reed sources, decorative planter parts ("Plant Hibiscus", "Plant Sapling Roses") and plain bold text in level descriptions have no plant page to link.

**Checked in a browser** in German: the home Plants box, the Tropiclands Map resources table, and plant cards on the Plants page.

**Check:** `scripts/checks/139-plant-links.mjs`.
