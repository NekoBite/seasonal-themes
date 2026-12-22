# Every theme

Words are the ALLI APP ones. Another site writes its own (see [`add-a-site.md`](add-a-site.md)). "Earn The Glow." follows each headline on ALLI APP.

| Id | Dates | Headline | Rotating line | Decoration |
|---|---|---|---|---|
| `christmas` | 1 to 26 Dec | Run Through the Snow. | Merry Christmas from ALLI. | Snow, red/gold/green/white lights, Santa hat |
| `newyear` | 27 Dec to 5 Jan | New Year. New Stride. | Start the year on the right foot. | Confetti and sparkles, gold/silver lights, party hat, a countdown to midnight on 1 January in the visitor's own time, then "Happy New Year" |
| `lunarnewyear` | 3 days before New Year's Day to the 15th day (Lantern Festival); dates 2025 to 2036 | Lucky Steps Ahead. | Happy Lunar New Year from ALLI. | Red envelopes and gold sparkles, red/gold lights, lantern |
| `valentines` | 7 to 14 Feb | Run With Heart. | Bring someone you love along. | Rising hearts, red/pink lights, heart |
| `easter` | Palm Sunday to Easter Monday | Hop Into Spring. | Fresh starts, fresh steps. | Painted eggs and petals, bunny ears |
| `mothersday` | the 7 days ending the 2nd Sunday of May | Every Step For Mom. | Take Mom for a walk today. | Pink petals, flower |
| `fathersday` | the 7 days ending the 3rd Sunday of June | Every Step For Dad. | Race Dad around the block. | Blue and gold sparkles rising, bow tie |
| `summer` | 1 Jun to 31 Aug | Run The Summer. | Beat the heat: run early. | Rising sparkles, sun |
| `fall` | 1 Sep to 30 Nov | Fall Into Stride. | Crisp air. Fresh miles. | Falling leaves, maple leaf |
| `halloween` | 17 to 31 Oct | Run If You Dare. | Trick or treat? Treat your legs. | Bats and sparkles, orange/purple/green lights, witch hat |
| `thanksgiving` | the Friday before the 4th Thursday of November to the Sunday after | Thankful For Every Step. | Walk off the feast. | Falling leaves, pilgrim hat |

The rotating line is a running site's wording ("Every step counts. / Every step pays. / Every step glows." plus the one above). On a site that is not about running, write your own.

## Where the dates come from

These are the preset dates. An admin can [pick other From and To dates](switch-contract.md#picking-the-dates-requirement) for any one occurrence.

- Easter: the Gregorian computus, for any year.
- Mother's Day and Father's Day: the second Sunday of May and the third Sunday of June (the United States rule, used by many countries; not all).
- Thanksgiving: the fourth Thursday of November (the United States; Canada's is in October and is not included).
- Lunar New Year: the date of New Year's Day by year, in a table in `src/season.js`. It ends in 2036. Extend it before then.
- Summer is June to August (northern hemisphere), not a hot season anywhere in particular. A site in the southern hemisphere or the tropics should skip `summer` and `fall`.

## What each theme changes, and what it must not

It may change: a badge, the headline, one rotating line, decoration, a countdown, an accessory on the logo, and the accent colour.

It must not change: prices, rewards, commission, any number, any legal or risk wording, or the sign-up and log-in flow.
