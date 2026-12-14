# 162: UI clean-up agent batch 3

Ports kellan-agents/outlanders2-wiki PR 7 (two code commits, c385ad8 and af0299b). The agent's numbered changelog, note and check (7-) are replaced by this note, one changelog entry and check 162.

- Building infobox recipes printed "ratio", the internal kind of the recipe record, after amounts such as "1 Flour + 2 Egg + 1 Stick → 8 Gingerbread Man". The note is now left out for those recipes; the amounts say what the row means.
- "per cycle" and "per trade" are kept where a timed process or a trade exists.
- The agent's changelog fragment still said the note became "per unit", from its first pass; that was wrong (the stored recipe is the game's batch, not per-output amounts) and is not used.
- Not changed here: a few level rows print an empty note span after "Released with Oona's story in Campaign 3."; it shows nothing and predates this PR.
