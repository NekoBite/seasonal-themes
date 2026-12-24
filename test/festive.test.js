import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { seasonOn, SEASON_IDS, SEASON_TEXT, LUNAR_NEW_YEAR } from '../src/season.js';

// festive.js repeats the calendar so plain websites need only one file. This test keeps the two identical.
const sandbox = { URLSearchParams };
runInNewContext(readFileSync(new URL('../festive/festive.js', import.meta.url), 'utf8'), sandbox);
const Festive = sandbox.Festive;

test('festive.js has the same theme ids, in the same order, as src/season.js', () => {
  assert.deepEqual([...Festive.SEASON_IDS], [...SEASON_IDS]);
  assert.deepEqual(Object.keys(Festive.THEMES).sort(), [...SEASON_IDS].sort());
});

test('festive.js picks the same theme as src/season.js on every day from 2025 to 2036, with and without skips', () => {
  const skips = [[], ['halloween'], ['lunarnewyear', 'christmas'], ['fall', 'summer', 'newyear']];
  for (let y = Math.min(...Object.keys(LUNAR_NEW_YEAR)); y <= Math.max(...Object.keys(LUNAR_NEW_YEAR).map(Number)); y++) {
    for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 86_400_000) {
      const d = new Date(t);
      const [yy, mm, dd] = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
      for (const skip of skips) assert.equal(Festive.seasonOn(yy, mm, dd, skip), seasonOn(yy, mm, dd, skip), `${yy}-${mm}-${dd} skip=${skip}`);
    }
  }
});

test('festive.js and src/season.js agree when an admin has picked dates, including unusable ones', () => {
  const dates = {
    christmas: { 2026: { from: '2026-11-20', to: '2026-12-20' }, 2027: { from: '2027-12-26', to: '2027-12-01' } },
    valentines: { 2027: { from: '2026-12-28', to: '2027-01-02' } },
    lunarnewyear: { 2027: { from: '2027-02-08', to: '2027-03-01' } },
    newyear: { 2027: { from: '2027-12-20', to: '2028-01-20' } },
    summer: { 2027: { from: '2027-02-30', to: '2027-03-05' } },
  };
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2029, 0, 1); t += 86_400_000) {
    const d = new Date(t);
    const day = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
    for (const skip of [[], ['newyear']]) assert.equal(Festive.seasonOn(...day, skip, dates), seasonOn(...day, skip, dates), `${day} skip=${skip}`);
  }
  assert.equal(Festive.resolve('', { mode: 'auto', dates }, new Date(2026, 10, 25, 12)), 'christmas');
});

test('resolve: the address beats the switch, the switch beats the calendar', () => {
  const day = new Date(2026, 11, 21, 12);
  assert.equal(Festive.resolve('', null, day), 'christmas');
  assert.equal(Festive.resolve('', { mode: 'auto', skip: ['christmas'] }, day), 'winter');
  assert.equal(Festive.resolve('', { mode: 'off' }, day), 'none');
  assert.equal(Festive.resolve('', { mode: 'halloween' }, day), 'halloween');
  assert.equal(Festive.resolve('?season=easter', { mode: 'off' }, day), 'easter');
  assert.equal(Festive.resolve('?season=none', null, day), 'none');
  assert.equal(Festive.resolve('?season=diwali', null, day), 'christmas');
});

test('the greeting and message: the same standard ones as src/season.js, and an admin\'s own when the switch sends them', () => {
  for (const id of SEASON_IDS) {
    const { greeting, message } = Festive.words(id, null);
    assert.deepEqual({ greeting, message }, { greeting: SEASON_TEXT[id].greeting, message: SEASON_TEXT[id].message }, id);
  }
  const own = { ...Festive.words('spring', { messages: { spring: { message: 'Sawasdee, spring!' } } }) };
  assert.deepEqual(own, { greeting: 'Hello Spring', message: 'Sawasdee, spring!' });
  assert.equal(Festive.words('spring', { messages: { spring: { message: 7, greeting: ' ' } } }).greeting, 'Hello Spring');
});
