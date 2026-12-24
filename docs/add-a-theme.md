# Add a theme, or change a date

The calendar exists in several places. Change them together, in this order.

## 1. The calendar: `src/season.js`

- A new theme needs an id (lowercase, no spaces), a name in `SEASON_NAMES`, a place in `SEASON_IDS`, and a window in `seasonWindows(year)`. `SEASON_IDS` is also the priority order: the earlier one wins an overlap, so put a holiday before the season it falls in.
- A window is `[first day, last day]` as UTC timestamps. Use `nthWeekday(year, month, weekday, n)` for "the second Sunday of May" and `easterSunday(year)` for Easter. A window that never matches is `[0, -1]`.
- Its greeting, headline, rotating line and message go in `SEASON_TEXT`.
- A holiday that depends on a lunar or other calendar needs a table of dates, like `LUNAR_NEW_YEAR`. Say in a comment where the dates come from and when the table runs out. Check the dates against a second source.
- Add the date cases to `test/season.test.js`, including the day before and the day after each end of the window, and one case in a year where it overlaps another theme.

## 2. The picture: `art/`

- Add a picture to `art/scenes.js` (sky, ground, particles, moving characters; the file's header explains every field) and any new character to `art/sprites.js`. The shoe with a hat, `shoe-<name>`, is the theme's runner.
- `npm run scenes` rebuilds `festive/festive-scenes.json`; a test fails while it is out of date.

## 3. The drop-in script: `festive/festive.js`

- Repeat the same id in `IDS` and the same window in `windows()`. The code there is the same calendar written in older JavaScript; copy the logic, not the style.
- Add the theme to `THEMES`: `shape` (one or several of `snow`, `confetti`, `heart`, `leaf`, `petal`, `egg`, `bat`, `sparkle`, `envelope`), `colors`, `size`, `rise` and `spin` if wanted, `lights` (bulb colours or `null`), `accent` and `greeting`. A new particle shape needs a case in `drawShape()`.
- `npm test` now fails until the two calendars agree on every day from 2025 to 2036. That is the point of the test.

## 4. The ALLI APP code (if the theme should be in the app too)

- `alli-app/src/features/landing/season.ts`: the same id and window in TypeScript; add the cases to `season.test.ts`.
- `alli-app/src/features/landing/themes.ts`: the same words (the headline must fit two lines on a phone), icon, accessory and the shoe on the step counter.
- `alli-app/src/features/landing/scenes.json`: copy `festive/festive-scenes.json` over it.
- `alli-app/src/features/garden/art/orchard.ts`: what hangs on the garden's trees (`DRESSING`).
- `alli-app/src/features/landing/Decor.tsx`: a new accessory in `accessories`, if it needs one.
- `festive.js` and `festive-scenes.json` copies already hosted on websites (`alli-coin-website/public/assets/`): copy the new files over them.
- `ALLIAPP-Current/src/services/season.js`: replace with this repository's `src/season.js`; `public/admin/festive-scenes.json`: copy `festive/festive-scenes.json` over it. Update the list of theme ids in `docs/project-spec.md` (SITE-5 and the `siteSeason` row) so it stays true. The back-office page lists themes from the server's calendar, so it needs no change.
- Rebuild the member site (`scripts/build-web.sh ../alli-app`) and commit `web/`.

## 5. This repository's docs

- [`themes.md`](themes.md) and the table in the README.

## Moving a date

Change `windows()` in `src/season.js` and `festive.js`, then the tests. If one site needs a different date (Thailand's Mother's Day is 12 August, Father's Day 5 December), do not change the shared calendar: use "Always: (theme)" with an end date in the back office, or add a regional theme id (for example `mothersday-th`) with its own window.

## Ideas not built

Songkran, Loy Krathong, Diwali, Eid, Black Friday, a company anniversary. Each is a window and a `THEMES` entry. Ask the owner which, and in which region, before adding one.
