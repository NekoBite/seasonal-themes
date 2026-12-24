# seasonal-themes: rules for working in this repository

- `src/season.js` is the one calendar. `festive/festive.js` repeats it for plain websites, and `test/festive.test.js` fails if the two choose a different theme on any day from 2025 to 2036. Change both together, then run `npm test`.
- The ALLI APP code in `NekoBite/alli-app` (`src/features/landing/season.ts`) and `NekoBite/ALLIAPP-Current` (`src/services/season.js`) is a copy of the same calendar. A calendar change here is not finished until those are changed too (see `docs/add-a-theme.md`).
- `festive/festive-scenes.json` is built from `art/` (`npm run scenes`). Never edit it by hand. Its copies are `alli-app/src/features/landing/scenes.json`, `ALLIAPP-Current/public/admin/festive-scenes.json` and `alli-coin-website/public/assets/festive-scenes.json`: copy it over all three when it changes.
- A theme changes words and decoration only. Never write festive text that promises a reward, bonus, discount or price.
- Decoration must be hidden from screen readers, ignore taps, and stay still for reduced motion.
- `npm test` needs only Node 20. The browser test uses Playwright when it is installed and is skipped otherwise.
- Keep the docs short and true: if you change behaviour, change the page in `docs/` that describes it.
