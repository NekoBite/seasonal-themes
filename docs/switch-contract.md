# The switch contract

What a back office stores, and what a site reads.

## What a site reads

A JSON object, from any URL:

```json
{ "mode": "auto", "skip": [], "active": "christmas" }
```

| Field | Type | Meaning |
|---|---|---|
| `mode` | string | `auto`, `off`, or a theme id. The one field a site must understand |
| `skip` | string[] | Theme ids the calendar skips in `auto`. Absent means none |
| `active` | string | The theme on today, worked out on UTC, or `none`. For display in a back office. Sites should not rely on it: they work the theme out on the visitor's own date from `mode` and `skip` |

A static file is enough for a site with no back office: see [`../season.example.json`](../season.example.json). Edit the file to change the season.

The ALLI APP server serves the same object at `GET /api/public/season` (any origin may read it; it is cached for five minutes), and inside `GET /api/public/info` as `season`.

## What a back office stores

Three settings. Validation, as implemented in ALLI APP:

| Setting | Default | Rule |
|---|---|---|
| `siteSeason` | `auto` | One of `auto`, `off`, or a theme id. Anything else is refused |
| `siteSeasonUntil` | empty | Empty or a real `YYYY-MM-DD`. Stored only when `siteSeason` is a theme id; cleared for `auto` and `off` |
| `siteSeasonsOff` | empty list | Only known theme ids. Stored in the calendar's order |

`effectiveMode(config, today)` in `src/season.js` turns a stored chosen theme into `auto` after its end date. `publicSeason(config, now)` builds the object above. A server written in JavaScript can import both; one in another language needs the same few lines (the code is under 30 lines).

## The back-office page

In ALLI APP (System › Seasonal theme):

- **Visitors see now:** the theme on today and why ("by the calendar", "chosen by staff, until 2027-01-15", "themes are switched off");
- **Mode:** Automatic, Off, or Always: (a theme). With a chosen theme, an optional "Until" date;
- **Calendar:** the next twelve themes with dates, a box to skip each, and a Preview link (`?season=<id>`);
- saving is an ordinary settings change: versioned, written to the audit log, needing the settings permission.

Use "Always" to start a theme early, keep it longer, or run one on a different date. For example Thailand's Mother's Day (12 August) and Father's Day (5 December) are not in the calendar, which follows the Western dates: choose Mother's Day on 12 August with an end date of 12 August.

## Adding the switch to another back office

1. Copy `src/season.js` (or its three functions) into the server.
2. Add the three settings with the validation above.
3. Add `GET /api/public/season` returning `publicSeason(config)`, with `Access-Control-Allow-Origin: *`.
4. Add the page. The ALLI APP one is `pageSeason` in `ALLIAPP-Current/public/admin/index.html`.
5. Test it like `ALLIAPP-Current/test/backoffice.test.js` ("seasonal theme: …"): who may save, what the public endpoint returns, an expired end date, rejected values.
