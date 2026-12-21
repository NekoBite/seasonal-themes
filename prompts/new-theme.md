# Prompt: add a holiday, or change a date

Paste this into a session that has `NekoBite/seasonal-themes` attached, plus `NekoBite/alli-app` and `NekoBite/ALLIAPP-Current` if the theme should reach ALLI APP.

```text
Add a new seasonal theme to the shared calendar, or change a date.

Holiday or change: <for example "Songkran, 13 to 15 April" or "Mother's Day in Thailand is 12 August">
Region and source of the dates: <where the dates come from>
Words: <badge, headline of two lines at most, one rotating line, or "propose them and show me">
Decoration: <shapes, colours, a logo accessory, or "propose">

Read NekoBite/seasonal-themes: CLAUDE.md, docs/how-it-works.md and docs/add-a-theme.md, then follow
docs/add-a-theme.md in order: src/season.js and its tests, festive/festive.js, then the ALLI APP code
in alli-app and ALLIAPP-Current if I asked for it there, then the docs.

Rules: change the calendar in every place together; npm test in seasonal-themes must pass (it compares
festive.js with src/season.js on every day from 2025 to 2036); a theme never promises a reward, bonus or
price; if one region needs a different date, do not move the shared date: propose a regional theme id.

Show me screenshots of the new theme on a 390 px phone and a 1280 px desktop before opening any pull request.
```
