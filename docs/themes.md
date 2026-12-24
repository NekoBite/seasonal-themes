# Every theme

Words are the ALLI APP ones, in `SEASON_TEXT` (`src/season.js`); staff can replace any of them in the back office. Another site writes its own (see [`add-a-site.md`](add-a-site.md)). "Earn The Glow." follows each headline on ALLI APP.

| Id | Dates | Greeting | Headline | Rotating line | Message | Picture, particles and logo accessory |
|---|---|---|---|---|---|---|
| `christmas` | 1 to 26 Dec | Merry Christmas | Run Through the Snow. | Merry Christmas from ALLI. | May your days be merry, bright and full of happy steps. | Snowy village at night: a decorated tree, snowman, Santa's sleigh over the moon; snowflakes, Santa hat |
| `newyear` | 27 Dec to 5 Jan | Happy New Year | New Year. New Stride. | Start the year on the right foot. | New year, fresh laces. Here is to twelve months of good miles. | City at midnight: fireworks, balloons, a clock, champagne; confetti, party hat, and a countdown to midnight on 1 January in the visitor's own time |
| `lunarnewyear` | 3 days before New Year's Day to the 15th day (Lantern Festival); dates 2025 to 2036 | Happy Lunar New Year | Lucky Steps Ahead. | Happy Lunar New Year from ALLI. | Wishing you health, happiness and a lucky path all year long. | A dragon before a golden moon, pagodas, lanterns; red envelopes and blossoms, lantern |
| `valentines` | 7 to 14 Feb | Happy Valentine's Day | Run With Heart. | Bring someone you love along. | Every step is sweeter side by side. Take someone you love for a walk. | Cupid, balloons and roses under pink clouds; rising hearts, heart |
| `easter` | Palm Sunday to Easter Monday | Happy Easter | Hop Into Spring. | Fresh starts, fresh steps. | Hop outside, breathe in and enjoy a bright, colourful day. | A bunny, chick and egg basket in a meadow; eggs and petals, bunny ears |
| `mothersday` | the 7 days ending the 2nd Sunday of May | Happy Mother's Day | Every Step For Mom. | Take Mom for a walk today. | To the one who walked beside us first: thank you, Mom. | Tulip fields, a bouquet and butterflies; petals, flower |
| `fathersday` | the 7 days ending the 3rd Sunday of June | Happy Father's Day | Every Step For Dad. | Race Dad around the block. | To the one who taught us to keep going: thank you, Dad. | Mountains, kites and a trophy; sparkles, bow tie |
| `halloween` | 17 to 31 Oct | Happy Halloween | Run If You Dare. | Trick or treat? Treat your legs. | Something is following you. Do not worry, it is only your shadow. | A haunted house, witch, ghosts and pumpkins; bats and sweets, witch hat |
| `thanksgiving` | the Friday before the 4th Thursday of November to the Sunday after | Happy Thanksgiving | Thankful For Every Step. | Walk off the feast. | Grateful for every step, and for everyone who takes them with us. | A turkey, pumpkins and wheat; falling leaves, pilgrim hat |
| `spring` | 1 Mar to 31 May | Hello Spring | Bloom With Every Step. | New season. New path. | The flowers are out. Step outside and bloom along with them. | Cherry blossom, tulips, birds and bees by a stream; blossoms, butterfly |
| `summer` | 1 Jun to 31 Aug | Hello Summer | Run The Summer. | Beat the heat: run early. | Sun up, shades on. Drink some water and chase the sea breeze. | A beach with palm trees, a parasol and a smiling sun; bubbles, sun |
| `fall` | 1 Sep to 30 Nov | Hello Autumn | Fall Into Stride. | Crisp air. Fresh miles. | Golden leaves, cool air and a path that crunches underfoot. | A fox, mushrooms and a hot-air balloon over orange hills; maple leaves, maple leaf |
| `winter` | 1 Dec to the last day of Feb | Hello Winter | Glow Through The Cold. | Warm up. Head out. | Wrap up warm, step into the frost and leave the first footprints. | Snowy peaks under northern lights, penguins and a skater; ice crystals, beanie |

The pictures are drawn in `art/` and built into `festive/festive-scenes.json`.

The rotating line is a running site's wording ("Every step counts. / Every step pays. / Every step glows." plus the one above). On a site that is not about running, write your own.

## Where the dates come from

These are the preset dates. An admin can [pick other From and To dates](switch-contract.md#picking-the-dates-requirement) for any one occurrence.

- Easter: the Gregorian computus, for any year.
- Mother's Day and Father's Day: the second Sunday of May and the third Sunday of June (the United States rule, used by many countries; not all).
- Thanksgiving: the fourth Thursday of November (the United States; Canada's is in October and is not included).
- Lunar New Year: the date of New Year's Day by year, in a table in `src/season.js`. It ends in 2036. Extend it before then.
- Summer is June to August (northern hemisphere), not a hot season anywhere in particular. A site in the southern hemisphere or the tropics should skip `spring`, `summer`, `fall` and `winter`.
- Spring, Summer, Autumn and Winter fill every day a holiday does not take, so the plain look shows only when staff skip a season or choose Off.

## What each theme changes, and what it must not

It may change: a badge, the headline, one rotating line, a greeting and message, decoration (the picture, particles and lights), a countdown, an accessory on the logo, and the accent colour.

It must not change: prices, rewards, commission, any number, any legal or risk wording, or the sign-up and log-in flow.
