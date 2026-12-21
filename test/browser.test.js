import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// Drives festive/demo.html in a real browser. Skipped when Playwright is not installed.
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* skipped below */ }
const demo = fileURLToPath(new URL('../festive/demo.html', import.meta.url));

test('the drop-in script decorates the demo page', { skip: !chromium && 'playwright is not installed' }, async () => {
  const browser = await chromium.launch();
  try {
    const open = async (query, opts = {}) => {
      const page = await (await browser.newContext({ viewport: { width: 1000, height: 700 }, ...opts })).newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`file://${demo}${query}`);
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
    assert.equal(await page.getAttribute('html', 'data-season'), null);
    assert.equal(await page.locator('canvas').count(), 0);
    assert.equal(await page.textContent('h1'), 'Run The Future.');

    ({ page } = await open('?season=christmas', { reducedMotion: 'reduce' }));
    assert.equal(await page.locator('canvas').count(), 0, 'no moving particles with reduced motion');
    assert.equal(await page.locator('.festive-lights').count(), 1, 'the still decoration stays');
  } finally {
    await browser.close();
  }
});
