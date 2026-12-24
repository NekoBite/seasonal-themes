# Add the themes to a site

Do this once per site. About an hour for a plain site, longer for an app.

## 0. Decide three things with the owner

| Decision | Options | Notes |
|---|---|---|
| **Which switch?** | **Shared**: read the ALLI APP switch (`https://alliapp.io/api/public/season`). Every site that reads it flips together, from one back-office page. **Own**: a `season.json` file on the site, or the site's own back office | Shared is the simplest and what the owner asked for. If alliapp.io is slow or down, the site uses the calendar after 2.5 seconds, so a staff "Off" would not reach it for that visit |
| **How strong?** | `playful`, `elegant`, `minimal` (see below) | Suggested: ALLI APP and Allicoin playful, BlackpearlRWA elegant, Trilumi minimal. The owner's call |
| **Which headlines?** | One short line per theme, in the site's own voice | Never a promise of a reward, bonus or price (see the rules in the README) |

Intensity, as `festive.js` applies it:

| | Particles | Lights | Use for |
|---|---|---|---|
| `playful` | full (40 on a desktop, 22 on a phone) | every colour the theme has | consumer apps |
| `elegant` | about a third as many | the theme's first colour only (gold for New Year) | finance, investment, premium brands |
| `minimal` | none if the theme has lights; a handful if not | yes, where the theme has them | calm, text-led sites |

## Path A: a plain website

Works for HTML, WordPress, Shopify, Webflow, any server-rendered or single-page site. You only need to add the script and mark up a few elements.

1. **Host the script.** Copy `festive/festive.js` onto the site (do not load it from a third-party CDN) and add, before `</body>`:

   ```html
   <script src="/festive.js" defer
           data-config="https://alliapp.io/api/public/season"
           data-scenes="/festive-scenes.json"
           data-intensity="playful"></script>
   ```

   Leave out `data-config` for the calendar alone, or point it at the site's own `season.json` (see [`../season.example.json`](../season.example.json)).

2. **Mark the hero.** Put `data-festive-hero` on the box the particles should fall in (the header or hero section). Without it, particles use a fixed layer over the whole viewport, which is heavier and easier to get wrong.

3. **Mark the headline.** On the hero's `<h1>` (or whichever element carries the line), add one attribute per theme you want to word differently:

   ```html
   <h1 data-festive-christmas="Season's Greetings."
       data-festive-newyear="Here's to a bright new year."
       data-festive-halloween="Light in the dark.">Original headline</h1>
   ```

   A theme without an attribute keeps the original headline. Decoration still shows.

4. **Place the picture and the greeting** (optional, `playful` only). Copy `festive/festive-scenes.json` next to the script, name it in `data-scenes`, and add two empty elements:

   ```html
   <p data-festive-message hidden></p>
   <div data-festive-scene hidden style="height: 280px"></div>
   ```

   The first shows the greeting and message (staff's own words when they wrote some), the second the animated picture. Both stay hidden when no theme is on.

5. **Check colours.** `festive.js` sets `--festive-accent` on `<html>` and a class `season-<id>` for each theme; with a picture also `--festive-text` and `--festive-glow-1` to `-3`. Use them if the site's own styles should follow (for example a gold link colour in `season-newyear`). Do not change text colours without checking contrast (4.5:1).

6. **Try every theme:** `?season=christmas`, `?season=newyear`, … `?season=none` on the real page, on a phone-sized screen and a desktop.

## Path B: an app or a component framework

Port the ALLI APP code rather than using `festive.js`, so the decoration can use the framework's own animation and theming.

1. **Calendar.** Copy `alli-app/src/features/landing/season.ts` (TypeScript) or `src/season.js` (JavaScript) into the project. Keep the same ids and dates; change nothing without also changing this repository.
2. **Themes.** Copy `themes.ts` (words, icon and accessory), and `festive/festive-scenes.json` with `scenes.ts` and `Scene.tsx`, which draw each theme's animated picture. Replace the words with the site's.
3. **Decoration.** `Decor.tsx` has the particles (the theme's own drawings), the string of lights and the logo accessories. `Hero.tsx` has the animated hero around them. They use `react-native-reanimated` and `react-native-svg`; for a web-only React project the same ideas work with CSS animations and inline SVG.
4. **Wire the switch.** In the hero, read the switch (`mode`, `skip`, `dates`, `messages`) from the shared endpoint or the project's own API, then choose the theme with `currentSeason({ server })`. Show no decoration until the switch has answered or failed, so a visitor never sees one theme flip to another. See `useSeason.ts` for how.
5. **Respect reduced motion.** `useReducedMotion()` from reanimated, or `prefers-reduced-motion` in CSS: no particles, no twinkling.
6. **Test.** Copy `season.test.ts` and keep its table of dates. Add a screenshot check of every theme on a phone width, in light and dark mode if the site has both.

## Before you finish

- [ ] Every theme looks right on a 390 px phone and a 1280 px desktop; text is readable over the decoration.
- [ ] The headline and the main button are visible on the first phone screen.
- [ ] `?season=none` gives the original page exactly.
- [ ] With reduced motion on, nothing moves.
- [ ] A tap on the main button works with decoration running (the browser test in this repository does this check for `festive.js`).
- [ ] No festive text promises a reward, bonus, discount or price.
- [ ] The site's own docs say where the script or code is, which switch it reads, and who to ask to change the season.
- [ ] If the site has its own back office, it has the Seasonal themes page (see [`switch-contract.md`](switch-contract.md)).
