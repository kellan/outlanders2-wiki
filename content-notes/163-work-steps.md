# 163: Step by step on kitchen and bakery pages

The maintainer asked what it would take to show villagers working through a workplace's steps, for example making cheese. Of three options (a strip built from decoded data, gameplay clips, or rendering the game's 3D villagers), they picked the data strip.

- **Where:** the Production section of each building page whose food chain is decoded in `food_rates` with two or more steps: Bakery, Cheesery, Cookie Shop, Desert Cookhouse, Dried Meat Shop, Fondue Bar, Gingerbread Man Shop, both Open Kitchens and Porridge Cookhouse (10 pages).
- **Steps and amounts** come from the building's own formula records (`rules.formulas`), matched to the `food_rates` steps by name. Where the two disagree on amounts the formula is used: the Bakery formula named "1 Stick -> 8 KitchenFire" makes 10 Kitchen Fire, which matches its 0.2 runs per batch.
- **Order:** each step comes after the steps that make what it uses, starting from the step that makes the building's food.
- **Times:** `food_rates` work seconds (villager works) and timed seconds (waits on its own), with the number of spots where more than one runs at once.
- **Left out:** the Stroganoff Cookhouse. Its decoded steps (DoubleStroganoff) do not match its formula records one to one, so no list is shown rather than a guessed one. The Foragers' Hut, Nopalero's Hut and Oasis have a single gathering step.
- **Animation:** `page.js` fills each step's bar in turn. Bar time grows with the square root of the step time (0.4 to 6 s), so a 400 s wait still takes longest without stalling the loop. It plays only while on screen, has a Pause button, and does nothing under prefers-reduced-motion; without page.js the bars are hidden and the list reads as plain text.
- **Not done:** real villager footage. Short gameplay clips of a few workplaces could be added later if someone records them.
- Checked at phone width and in dark mode.
