# seasonal-themes

Holiday themes for the group's websites and apps, switched from one place.

One calendar decides which theme is on (Christmas, New Year, Lunar New Year, Valentine's Day, Easter, Mother's Day, Father's Day, Halloween, Thanksgiving, and Spring, Summer, Autumn and Winter around them). A back office can override it: force a theme on, switch every theme off, skip a holiday, pick a theme's From and To dates, rewrite its greeting and message, or hold a theme until an end date, with no rebuild or redeploy. Every theme has an animated picture (a sky, a landscape and moving characters) that sites and apps draw from one file.

The first site to use it is ALLI APP (alliapp.io). This repository is what a new session needs to put the same thing on another site.

## Which file do I use?

| You are building… | Start with |
|---|---|
| A plain website (HTML, WordPress, any CMS, any framework) | [`festive/festive.js`](festive/festive.js): one file, no dependencies. Follow [`docs/add-a-site.md`](docs/add-a-site.md), path A |
| An app or a site written in React, Expo or another component framework | [`docs/add-a-site.md`](docs/add-a-site.md), path B, which points at the ALLI APP code to port |
| A back office that should control the switch | [`docs/switch-contract.md`](docs/switch-contract.md) and [`src/season.js`](src/season.js) |
| The From and To date pickers in another back office (ALLI APP has them) | Paste [`prompts/date-picker.md`](prompts/date-picker.md) |
| A new holiday, or a changed preset date | [`docs/add-a-theme.md`](docs/add-a-theme.md) |
| A new Claude session, to add this to a site | Paste [`prompts/new-site.md`](prompts/new-site.md) |

Read [`docs/how-it-works.md`](docs/how-it-works.md) first if you want the whole picture. It is short.

## What is in here

```
src/season.js           the calendar and the switch rules: the single source of truth (plain JavaScript, no dependencies)
festive/festive.js      drop-in script for any website: the calendar again, plus snow, hearts, leaves, lights, a countdown…
festive/festive-scenes.json   every theme's picture and characters as data (built; do not edit by hand)
art/                    the source of those pictures: sprites.js (characters), scenes.js (one picture per theme), build.js
festive/demo.html       a page to try every theme: open it with ?season=christmas, ?season=halloween, ?season=none …
season.example.json     what a switch looks like as a plain file, for a site with no back office
docs/                   how it works, the switch contract, adding a site, adding a theme, every theme and its dates
prompts/                text to paste into a new session
test/                   the calendar, festive.js against src/season.js, the pictures, and a real-browser check
```

## The themes

| Id | Theme | Dates (every year) |
|---|---|---|
| `christmas` | Christmas | 1 to 26 December |
| `newyear` | New Year | 27 December to 5 January, with a countdown to midnight |
| `lunarnewyear` | Lunar New Year | 3 days before New Year's Day to the Lantern Festival (dates listed to 2036) |
| `valentines` | Valentine's Day | 7 to 14 February |
| `easter` | Easter | Palm Sunday to Easter Monday |
| `mothersday` | Mother's Day | the week ending the second Sunday of May |
| `fathersday` | Father's Day | the week ending the third Sunday of June |
| `summer` | Summer | 1 June to 31 August |
| `fall` | Autumn | 1 September to 30 November |
| `halloween` | Halloween | 17 to 31 October |
| `thanksgiving` | Thanksgiving | the Friday before the fourth Thursday of November, to the Sunday after |
| `spring` | Spring | 1 March to 31 May |
| `winter` | Winter | 1 December to the last day of February, on the days no holiday takes |

Full rules, including which theme wins when two overlap: [`docs/themes.md`](docs/themes.md).

## Try it

```bash
npm test           # the calendar, festive.js against it, the pictures, and (if Playwright is installed) the demo page in a browser
npm run scenes     # rebuild festive/festive-scenes.json after changing art/
```

Open `festive/demo.html` in a browser and add `?season=christmas` (or any id above, or `none`) to the address.

## Where the working code lives

This repository holds the shared parts. The full ALLI APP implementation is the reference for anything more than a drop-in script:

| Repository | Files |
|---|---|
| `NekoBite/alli-app` | `src/features/landing/season.ts` (the calendar in TypeScript), `scenes.json` (a copy of `festive/festive-scenes.json`), `themes.ts` (each theme's words, icon and accessory), `Scene.tsx` (the animated picture), `Decor.tsx` (particles, lights, logo accessories), `Hero.tsx`, `app/welcome.tsx`; the step counter is `src/features/run/ui/StepCard.tsx` and the garden `src/features/garden/art/` |
| `NekoBite/ALLIAPP-Current` | `src/services/season.js` (this repository's `src/season.js`), `src/services/settings.js` (the five settings), `src/app.js` (`/api/public/info`, `/api/public/season`), `src/routes/admin.js` and `public/admin/index.html` (the Seasonal themes page), `docs/project-spec.md` (SITE-5) |

## Rules that apply everywhere

- **No promises.** A theme changes words and decoration. It never says "bonus", "reward" or "free" unless the system really pays it.
- **Reduced motion.** Nothing moves for visitors who ask for less motion.
- **Never in the way.** Decoration ignores taps and is hidden from screen readers. The headline and the main button stay visible on the first screen of a phone.
- **One calendar.** `src/season.js` is the source. Every other copy is tested against it or must be changed with it. See [`CLAUDE.md`](CLAUDE.md).
