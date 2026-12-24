# Prompt: add seasonal themes to a site

Paste this into a new session that has the site's repository and `NekoBite/seasonal-themes` attached. Fill in the three lines in angle brackets first.

```text
Add holiday themes to this website, using the shared seasonal-themes framework.

Site: <name and address>
Look: <playful | elegant | minimal>, brand colour <hex>
Headlines: <one short line per theme you want worded differently, or "write them in the site's voice and show me">

Start by reading, in NekoBite/seasonal-themes: README.md, docs/how-it-works.md and docs/add-a-site.md.
Work out whether this site is a plain website (path A: use festive/festive.js) or an app or
component-framework project (path B: port the ALLI APP code). Tell me which and why, and if the
site's code is not in this session, say so and stop.

Do:
1. Add the themes by the path you chose. Do not copy festive.js from a CDN: host it on the site.
2. Read the shared switch (https://alliapp.io/api/public/season) unless I said this site has its own.
3. Mark the hero and the headline as docs/add-a-site.md says. Keep the original page intact when the
   season is "none" (?season=none).
4. Do not change prices, rewards, commission, legal wording or the sign-up flow. No festive text may
   promise a reward, bonus, discount or price.
5. Honour reduced motion, keep the headline and main button on the first phone screen, keep text at
   4.5:1 contrast, and keep decoration out of the way of taps and out of the accessibility tree.

Verify, and show me the evidence:
- screenshots of every theme at 390 px and 1280 px (use ?season=<id>), plus ?season=none,
  plus one with reduced motion on;
- the site's own tests and lint still pass;
- a tap on the main button works with decoration running.

Do not open a pull request or deploy until I have seen the screenshots.
```

## Notes for whoever runs it

- The shared switch lives in the ALLI APP back office (System › Seasonal themes). Changing it there changes every site that reads it, within five minutes for sites that read `/api/public/season` (it is cached).
- If the site's owner wants its own back office control, follow [`../docs/switch-contract.md`](../docs/switch-contract.md) instead.
- Suggested looks: ALLI APP and Allicoin playful, BlackpearlRWA elegant, Trilumi minimal.
