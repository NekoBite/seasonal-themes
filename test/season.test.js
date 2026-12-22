import { test } from 'node:test';
import assert from 'node:assert/strict';
import { easterSunday, seasonOn, effectiveMode, publicSeason, seasonCalendar, cleanSeasonDates, SEASON_IDS } from '../src/season.js';

test('Easter Sunday is worked out for any year', () => {
  assert.deepEqual(easterSunday(2026), [4, 5]);
  assert.deepEqual(easterSunday(2027), [3, 28]);
  assert.deepEqual(easterSunday(2028), [4, 16]);
});

test('each theme falls on its dates', () => {
  const cases = [
    [[2026, 12, 21], 'christmas'], [[2026, 12, 26], 'christmas'],
    [[2026, 12, 27], 'newyear'], [[2027, 1, 1], 'newyear'], [[2027, 1, 5], 'newyear'], [[2027, 1, 6], 'none'],
    [[2027, 2, 14], 'valentines'], [[2027, 2, 21], 'none'],
    [[2027, 3, 21], 'easter'], [[2027, 3, 29], 'easter'], [[2027, 3, 30], 'none'],
    [[2027, 5, 9], 'mothersday'], [[2027, 5, 3], 'mothersday'], [[2027, 5, 10], 'none'],
    [[2027, 6, 20], 'fathersday'], [[2027, 6, 13], 'summer'], [[2027, 7, 15], 'summer'],
    [[2027, 9, 15], 'fall'], [[2027, 10, 17], 'halloween'], [[2027, 10, 31], 'halloween'], [[2027, 11, 1], 'fall'],
    [[2027, 11, 25], 'thanksgiving'], [[2027, 11, 19], 'thanksgiving'], [[2027, 11, 28], 'thanksgiving'], [[2027, 11, 29], 'fall'],
  ];
  for (const [[y, m, d], want] of cases) assert.equal(seasonOn(y, m, d), want, `${y}-${m}-${d}`);
});

test('Lunar New Year runs from three days before to the Lantern Festival, and shares February with Valentine\'s Day', () => {
  // 2026: New Year's Day 17 Feb, after Valentine's week.
  assert.equal(seasonOn(2026, 2, 14), 'valentines');
  assert.equal(seasonOn(2026, 2, 15), 'lunarnewyear');
  assert.equal(seasonOn(2026, 2, 13), 'valentines');
  assert.equal(seasonOn(2026, 2, 17), 'lunarnewyear');
  assert.equal(seasonOn(2026, 3, 3), 'lunarnewyear');
  assert.equal(seasonOn(2026, 3, 4), 'none');
  // 2029: New Year's Day 13 Feb, inside Valentine's week: Valentine's until the 12th, then Lunar New Year.
  assert.equal(seasonOn(2029, 2, 10), 'valentines');
  assert.equal(seasonOn(2029, 2, 14), 'lunarnewyear');
  assert.equal(seasonOn(2029, 2, 9), 'valentines');
  // 2027: New Year's Day 6 Feb; its first week runs to 13 Feb, then Valentine's Day itself, then the rest to the 20th.
  assert.equal(seasonOn(2027, 2, 3), 'lunarnewyear');
  assert.equal(seasonOn(2027, 2, 6), 'lunarnewyear');
  assert.equal(seasonOn(2027, 2, 14), 'valentines');
  assert.equal(seasonOn(2027, 2, 15), 'lunarnewyear');
  assert.equal(seasonOn(2027, 2, 20), 'lunarnewyear');
  // Past the table: no Lunar New Year.
  assert.equal(seasonOn(2040, 2, 20), 'none');
});

test('a skipped theme gives way to the next one, or to none', () => {
  assert.equal(seasonOn(2027, 10, 31, ['halloween']), 'fall');
  assert.equal(seasonOn(2027, 6, 20, ['fathersday']), 'summer');
  assert.equal(seasonOn(2026, 12, 21, ['christmas']), 'none');
});

test('a chosen theme stays on until its end date, then the calendar takes over', () => {
  const cfg = { siteSeason: 'valentines', siteSeasonUntil: '2026-12-31', siteSeasonsOff: [] };
  assert.equal(effectiveMode(cfg, '2026-12-31'), 'valentines');
  assert.equal(effectiveMode(cfg, '2027-01-01'), 'auto');
  assert.equal(effectiveMode({ ...cfg, siteSeasonUntil: '' }, '2030-01-01'), 'valentines');
});

test('the public answer: mode, skipped themes and the theme on today', () => {
  const day = new Date(Date.UTC(2026, 11, 21, 12));
  assert.deepEqual(publicSeason({ siteSeason: 'auto', siteSeasonUntil: '', siteSeasonsOff: [] }, day), { mode: 'auto', skip: [], active: 'christmas' });
  assert.deepEqual(publicSeason({ siteSeason: 'off', siteSeasonUntil: '', siteSeasonsOff: [] }, day), { mode: 'off', skip: [], active: 'none' });
  assert.deepEqual(publicSeason({ siteSeason: 'summer', siteSeasonUntil: '', siteSeasonsOff: ['fall'] }, day), { mode: 'summer', skip: ['fall'], active: 'summer' });
  assert.deepEqual(publicSeason({}, day).mode, 'auto');
});

test('the calendar lists every theme once a year, in date order', () => {
  const cal = seasonCalendar(2027);
  assert.deepEqual([...cal.map((c) => c.id)].sort(), [...SEASON_IDS].sort());
  assert.deepEqual(cal.map((c) => c.from), [...cal.map((c) => c.from)].sort());
  assert.deepEqual(cal.find((c) => c.id === 'easter'), {
    id: 'easter', name: 'Easter', year: 2027, from: '2027-03-21', to: '2027-03-29', presetFrom: '2027-03-21', presetTo: '2027-03-29', custom: false,
  });
});

test('picked dates replace the calendar\'s for that one occurrence only', () => {
  const dates = { christmas: { 2026: { from: '2026-11-20', to: '2026-12-20' } } };
  const on = (y, m, d) => seasonOn(y, m, d, [], dates);
  assert.equal(on(2026, 11, 19), 'fall');
  assert.equal(on(2026, 11, 20), 'christmas');
  assert.equal(on(2026, 12, 20), 'christmas');
  assert.equal(on(2026, 12, 21), 'none');
  assert.equal(on(2027, 12, 21), 'christmas', 'the next year is back on the calendar');
  assert.equal(seasonOn(2026, 12, 1, ['christmas'], dates), 'none', 'skip still applies');
});

test('picked dates may cross into the year before or after their occurrence', () => {
  assert.equal(seasonOn(2026, 12, 30, [], { valentines: { 2027: { from: '2026-12-28', to: '2027-01-02' } } }), 'newyear', 'priority still decides overlaps');
  assert.equal(seasonOn(2026, 12, 30, ['newyear'], { valentines: { 2027: { from: '2026-12-28', to: '2027-01-02' } } }), 'valentines');
  assert.equal(seasonOn(2028, 1, 8, [], { newyear: { 2026: { from: '2026-12-27', to: '2027-01-10' } } }), 'none');
  assert.equal(seasonOn(2027, 1, 10, [], { newyear: { 2026: { from: '2026-12-27', to: '2027-01-10' } } }), 'newyear');
});

test('Lunar New Year keeps its first week over Valentine\'s Day only inside its picked dates', () => {
  const late = { lunarnewyear: { 2027: { from: '2027-02-15', to: '2027-02-20' } } };
  assert.equal(seasonOn(2027, 2, 8, [], late), 'valentines');
  assert.equal(seasonOn(2027, 2, 16, [], late), 'lunarnewyear');
});

test('saving picked dates refuses anything unusable', () => {
  const good = { christmas: { 2026: { from: '2026-11-20', to: '2026-12-26' } } };
  assert.deepEqual(cleanSeasonDates(good), good);
  assert.deepEqual(cleanSeasonDates({ christmas: {} }), {});
  const range = (from, to) => ({ christmas: { 2026: { from, to } } });
  const bad = [
    null, [], { diwali: {} }, { christmas: null }, { christmas: { soon: {} } },
    range('2026-12-26', '2026-12-01'), range('2026-02-30', '2026-03-02'), range('2026-12-01', ''),
    range('2026-01-01', '2027-01-02'), range('2028-12-01', '2028-12-02'),
  ];
  for (const input of bad) assert.throws(() => cleanSeasonDates(input), JSON.stringify(input));
});

test('the calendar and the public answer carry picked dates', () => {
  const dates = { easter: { 2027: { from: '2027-03-01', to: '2027-03-29' } } };
  const row = seasonCalendar(2027, dates).find((c) => c.id === 'easter');
  assert.deepEqual([row.from, row.presetFrom, row.custom], ['2027-03-01', '2027-03-21', true]);
  const answer = publicSeason({ siteSeasonDates: dates }, new Date(Date.UTC(2027, 2, 2)));
  assert.deepEqual(answer, { mode: 'auto', skip: [], active: 'easter', dates });
});
