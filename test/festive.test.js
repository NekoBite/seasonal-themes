import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { seasonOn, SEASON_IDS, LUNAR_NEW_YEAR } from '../src/season.js';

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

test('resolve: the address beats the switch, the switch beats the calendar', () => {
  const day = new Date(2026, 11, 21, 12);
  assert.equal(Festive.resolve('', null, day), 'christmas');
  assert.equal(Festive.resolve('', { mode: 'auto', skip: ['christmas'] }, day), 'none');
  assert.equal(Festive.resolve('', { mode: 'off' }, day), 'none');
  assert.equal(Festive.resolve('', { mode: 'halloween' }, day), 'halloween');
  assert.equal(Festive.resolve('?season=easter', { mode: 'off' }, day), 'easter');
  assert.equal(Festive.resolve('?season=none', null, day), 'none');
  assert.equal(Festive.resolve('?season=diwali', null, day), 'christmas');
});
