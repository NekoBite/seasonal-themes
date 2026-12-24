# Prompt: From and To date pickers in the admin panel

Done on 24 December 2026: the ALLI APP back office has it (System › Seasonal themes). Kept as the pattern for another back office.

Paste this into a session that has `NekoBite/seasonal-themes`, `NekoBite/ALLIAPP-Current` and `NekoBite/alli-app` attached.

```text
Let admins pick each seasonal theme's From and To date on a calendar, instead of only the preset dates.

Read NekoBite/seasonal-themes first: CLAUDE.md and docs/switch-contract.md, section "Picking the dates
(requirement)". That section is the requirement; src/season.js there already implements the logic.

1. ALLIAPP-Current: replace src/services/season.js with seasonal-themes' src/season.js. Add the
   siteSeasonDates setting (validate with cleanSeasonDates), have /api/public/season and /api/public/info
   send it as publicSeason does, and add the date pickers and "Reset to preset" to the Seasonal theme page
   (pageSeason in public/admin/index.html). Update the tests and docs/project-spec.md (SITE-5).
2. alli-app: make src/features/landing/season.ts read `dates` the same way, pass it through from the
   switch, add tests, then rebuild the member site as docs/add-a-theme.md says.

Verify and show me: tests pass in both; a screenshot of the admin page with a changed row; a picked range
that changes what /api/public/season returns as `active`, and reset bringing the preset back.
```

Any website that hosts its own copy of `festive/festive.js` needs the new copy, or it keeps the preset dates.
