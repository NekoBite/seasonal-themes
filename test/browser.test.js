import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { SEASON_IDS } from '../src/season.js';

// Drives festive/demo.html in a real browser. Skipped when Playwright is not installed.
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* skipped below */ }

test('the drop-in script decorates the demo page', { skip: !chromium && 'playwright is not installed' }, async () => {
  const browser = await chromium.launch();
  const types = { html: 'text/html', js: 'text/javascript', json: 'application/json' };
  // Served over http, because a page opened from a file may not fetch the scene file.
  const server = createServer(async (req, res) => {
    const name = req.url.split('?')[0].slice(1);
    try { res.setHeader('content-type', types[name.split('.').pop()]).end(await readFile(new URL(`../festive/${name}`, import.meta.url))); } catch { res.writeHead(404).end(); }
  }).listen(0, '127.0.0.1');
  await new Promise((r) => { server.once('listening', r); });
  const demo = `http://127.0.0.1:${server.address().port}/demo.html`;
  try {
    const open = async (query, opts = {}) => {
      const page = await (await browser.newContext({ viewport: { width: 1000, height: 700 }, ...opts })).newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${demo}${query}`);
      await page.waitForTimeout(400);
      return { page, errors };
    };

    let { page, errors } = await open('?season=christmas');
    assert.equal(await page.getAttribute('html', 'data-season'), 'christmas');
    assert.equal(await page.textContent('h1'), 'Run Through the Snow.');
    assert.equal(await page.locator('canvas.festive-canvas').count(), 1);
    assert.equal(await page.locator('.festive-lights').count(), 1);
    assert.equal(await page.getAttribute('canvas.festive-canvas', 'aria-hidden'), 'true');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('canvas')).pointerEvents), 'none');
    // The call to action stays tappable: the topmost thing at its centre is the link itself.
    const hit = await page.evaluate(() => { const b = document.querySelector('a.btn').getBoundingClientRect(); return document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2).className; });
    assert.equal(hit, 'btn');
    assert.deepEqual(errors, []);

    ({ page, errors } = await open('?season=newyear'));
    assert.match(await page.textContent('.festive-countdown'), /to 20\d\d$|^Happy New Year/);
    assert.equal(await page.textContent('h1'), 'New Year. New Stride.');

    ({ page } = await open('?season=none'));
    assert.equal(await page.isVisible('[data-festive-scene]') || await page.isVisible('[data-festive-message]'), false);
    assert.equal(await page.getAttribute('html', 'data-season'), null);
    assert.equal(await page.locator('canvas').count(), 0);
    assert.equal(await page.textContent('h1'), 'Run The Future.');

    ({ page } = await open('?season=christmas', { reducedMotion: 'reduce' }));
    assert.equal(await page.locator('canvas').count(), 0, 'no moving particles with reduced motion');
    assert.equal(await page.locator('.festive-lights').count(), 1, 'the still decoration stays');
    assert.ok((await page.locator('.festive-scene > div').count()) > 5, 'the picture stays');
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'and nothing in it moves');

    // Every theme draws its picture and says its greeting, and every character but the still ones moves.
    for (const id of SEASON_IDS) {
      ({ page, errors } = await open(`?season=${id}`));
      assert.ok((await page.locator('.festive-scene > div').count()) > 5, id);
      assert.ok((await page.evaluate(() => document.getAnimations().length)) > 5, id);
      assert.ok((await page.textContent('[data-festive-message] strong')).length > 5, id);
      assert.equal(await page.getAttribute('[data-festive-scene]', 'aria-hidden'), 'true');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${id}: no sideways scroll`);
      assert.deepEqual(errors, [], id);
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});
