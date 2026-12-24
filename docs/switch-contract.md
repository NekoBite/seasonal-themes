# The switch contract

What a back office stores, and what a site reads.

## What a site reads

A JSON object, from any URL:

```json
{ "mode": "auto", "skip": [], "active": "christmas", "dates": { "christmas": { "2026": { "from": "2026-11-20", "to": "2026-12-26" } } },
  "messages": { "christmas": { "greeting": "Merry Christmas, runners" } } }
```

| Field | Type | Meaning |
|---|---|---|
| `mode` | string | `auto`, `off`, or a theme id. The one field a site must understand |
| `skip` | string[] | Theme ids the calendar skips in `auto`. Absent means none |
| `dates` | object | Dates an admin picked, by theme id and year (below). Absent means none |
| `messages` | object | Words an admin wrote, by theme id: any of `greeting`, `headline`, `line`, `message`. A missing one keeps the site's own. Plain text: show it as text, never as HTML. Absent means none |
| `active` | string | The theme on today, worked out on UTC, or `none`. For display in a back office. Sites should not rely on it: they work the theme out on the visitor's own date from `mode`, `skip` and `dates` |

A static file is enough for a site with no back office: see [`../season.example.json`](../season.example.json). Edit the file to change the season.

The ALLI APP server serves the same object at `GET /api/public/season` (any origin may read it; it is cached for five minutes), and inside `GET /api/public/info` as `season`.

## What a back office stores

Five settings. ALLI APP has them all.

| Setting | Default | Rule |
|---|---|---|
| `siteSeason` | `auto` | One of `auto`, `off`, or a theme id. Anything else is refused |
| `siteSeasonUntil` | empty | Empty or a real `YYYY-MM-DD`. Stored only when `siteSeason` is a theme id; cleared for `auto` and `off` |
| `siteSeasonsOff` | empty list | Only known theme ids. Stored in the calendar's order |
| `siteSeasonDates` | `{}` | `{ themeId: { year: { from, to } } }`. Checked by `cleanSeasonDates`: known theme, real `YYYY-MM-DD` dates, `from` not after `to`, at most 366 days, both within a year of `year` |
| `siteSeasonMessages` | `{}` | `{ themeId: { greeting, headline, line, message } }`, only the fields that differ from the preset. Checked by `cleanSeasonMessages`: known theme, known fields, plain text on one line, at most 40, 40, 60 and 140 characters. An empty text means the preset |

`effectiveMode(config, today)` in `src/season.js` turns a stored chosen theme into `auto` after its end date. `publicSeason(config, now)` builds the object above. A server written in JavaScript can import both; one in another language needs the same few lines (the code is under 30 lines).

## The back-office page

In ALLI APP (System › Seasonal themes):

- **Visitors see now:** the theme on today and why ("by the calendar", "chosen by staff, until 2027-01-15", "themes are switched off");
- **Mode:** Automatic, Off, or Always: (a theme). With a chosen theme, an optional "Until" date;
- **A card for every theme:** its animated picture, an on/off switch, **From and To date pickers** for its next two occurrences (below), its four **messages** with the characters left, and a Preview link (`?season=<id>`);
- saving is an ordinary settings change: versioned, written to the audit log, needing the settings permission.

Use "Always" to start a theme early, keep it longer, or run one on a different date. For example Thailand's Mother's Day (12 August) and Father's Day (5 December) are not in the calendar, which follows the Western dates: choose Mother's Day on 12 August with an end date of 12 August.

## Picking the dates (requirement)

The admin picks each theme's From and To date on a calendar instead of being limited to the preset ones.

- Every occurrence has a From and a To date picker (`<input type="date">` is enough), filled with the dates in force.
- The picked range is saved in `siteSeasonDates` under the row's theme id and `year`. It replaces **that one occurrence**. The next year's row starts from the preset again, which matters for holidays that move (Easter, Lunar New Year).
- A row with picked dates is marked as changed and has **Reset to preset**, which deletes its entry. Picking the preset dates again also deletes it.
- To cannot be before From. The server checks with `cleanSeasonDates` and refuses bad values.
- When two ranges overlap, the usual [priority order](how-it-works.md#overlaps) still decides, so say on the row which theme will hide it.
- Skip boxes, "Always" and "Off" work as before.
- Saving needs the settings permission and is written to the audit log.

Rows come from `seasonCalendar(year, siteSeasonDates)`, which returns `from`, `to`, `presetFrom`, `presetTo`, `custom` and `year`. Ask for last year, this year and the next two, and drop rows whose `to` is past. `seasonHiddenBy` says which other themes cover its days.

## Editing the messages

`SEASON_TEXT` holds the preset words and `SEASON_TEXT_MAX` the longest each may be. The form shows the words in force and saves only what differs. The person writing them must not promise a reward, bonus, discount or price: say so on the page.

## Adding the switch to another back office

1. Copy `src/season.js` into the server.
2. Add the five settings with the validation above.
3. Add `GET /api/public/season` returning `publicSeason(config)`, with `Access-Control-Allow-Origin: *`.
4. Add the page. The ALLI APP one is `pageSeason` in `ALLIAPP-Current/public/admin/index.html`.
5. Test it like `ALLIAPP-Current/test/backoffice.test.js` ("seasonal theme: …"): who may save, what the public endpoint returns, an expired end date, rejected values.
