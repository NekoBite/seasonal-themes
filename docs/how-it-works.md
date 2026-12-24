# How it works

## Three parts

1. **The calendar** (`src/season.js`) knows every theme's dates for any year and says which theme a given day falls in. Easter, the second Sunday of May, the third Sunday of June and the fourth Thursday of November are worked out; Lunar New Year has no formula, so its dates are a table (2025 to 2036).
2. **The switch** is five values a back office stores. It decides whether the calendar is followed:

   | Value | Meaning |
   |---|---|
   | `siteSeason` | `auto` follows the calendar. `off` shows no theme. A theme id (`halloween`…) shows that theme now |
   | `siteSeasonUntil` | The last day a chosen theme stays on, as `YYYY-MM-DD` (UTC). The day after, it goes back to `auto`. Empty means until changed. Cleared when the mode is `auto` or `off` |
   | `siteSeasonsOff` | Theme ids the calendar skips in `auto` |
   | `siteSeasonDates` | From and To dates an admin picked for one occurrence of a theme, used in `auto` instead of the preset ones ([details](switch-contract.md#picking-the-dates-requirement)) |
   | `siteSeasonMessages` | An admin's own greeting, headline, rotating line and message for a theme, instead of the preset ones |

3. **The site** reads the switch, picks a theme and draws it: an animated picture, a greeting, a headline, falling or rising shapes, a string of lights, an accessory on the logo, a countdown. How it draws is the site's own business.

## Which theme shows

The first match wins:

1. `?season=<id>` or `?season=none` in the address. A preview for that one visitor.
2. The switch, when the site can read it: `off`, or a chosen theme.
3. A build-time override, where the platform has one (ALLI APP: `EXPO_PUBLIC_SEASON`).
4. The calendar, on **the visitor's own date**, skipping `siteSeasonsOff` and using `siteSeasonDates`.

If the switch cannot be read (the server is down, or answers too slowly), the site uses step 4. So a switch set to `off` does not take effect on a visitor who could not reach it. That is the price of never holding a page up.

## Two clocks

- The **site** uses the visitor's own calendar date. Near midnight a visitor in another time zone may see the next or the last theme. That is on purpose: Christmas starts when it is 1 December for the visitor.
- The **server** works out "the theme today" on UTC for the back office's "Visitors see now" line and for `/api/public/season`'s `active` field. Sites should use `mode`, `skip`, `dates` and `messages` and work the date out themselves, which `festive.js` does.

## Overlaps

Themes are tried in this order: `newyear`, `christmas`, `valentines`, `lunarnewyear`, `easter`, `mothersday`, `fathersday`, `halloween`, `thanksgiving`, `summer`, `fall`, `spring`, `winter`. The first one whose dates include the day wins, so a holiday beats its season (Halloween over Autumn, Christmas over Winter). One special rule: **Lunar New Year wins from New Year's Day to the 7th day**, (only on days inside its From and To, if an admin picked them), so in a year when it falls inside Valentine's week, Valentine's Day keeps its days before it and Lunar New Year takes over.

## What a site must do

Whatever the framework, a good integration:

- reads the switch once on load, with a short timeout, and falls back to the calendar;
- applies a theme by adding a class or attribute to the page root (`season-christmas`) so styles can follow;
- changes only words and decoration, never prices, rewards or promises;
- animates only what is on screen, and stops when it scrolls out of view or the tab is hidden;
- shows still decoration, with no particles and no twinkling, for visitors who ask for reduced motion;
- keeps decoration out of the accessibility tree and out of the way of taps.

See [`add-a-site.md`](add-a-site.md) for the steps and [`switch-contract.md`](switch-contract.md) for the exact data.
