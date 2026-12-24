import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildScenes } from '../art/scenes.js';
import { SEASON_IDS } from '../src/season.js';

const scenes = buildScenes();
const MOTIONS = ['still', 'cross', 'run', 'bob', 'sway', 'lean', 'spin', 'pulse', 'twinkle', 'rise', 'burst', 'flutter'];

test('festive-scenes.json is what art/ builds (run `npm run scenes`)', () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL('../festive/festive-scenes.json', import.meta.url), 'utf8')), scenes);
});

test('every theme has a complete picture', () => {
  assert.deepEqual(Object.keys(scenes.themes).sort(), [...SEASON_IDS].sort());
  for (const [id, t] of Object.entries(scenes.themes)) {
    assert.equal(t.sky.length, 3, id);
    assert.equal(t.glow.length, 3, id);
    assert.ok(t.lights.length >= 3 && t.ground.length > 500, id);
    assert.ok(t.actors.length >= 8 || id === 'fathersday', `${id} has only ${t.actors.length} characters`);
    for (const a of t.actors) {
      assert.ok(scenes.sprites[a.s] && MOTIONS.includes(a.m), `${id} ${a.s} ${a.m}`);
      assert.ok(a.m === 'still' || a.t > 0, `${id} ${a.s} needs a time`);
    }
  }
});

test('the drawings hold only plain shapes: nothing that runs, loads or needs the page', () => {
  const allowed = new Set(['path', 'circle', 'ellipse', 'rect', 'g', 'defs', 'linearGradient', 'radialGradient', 'stop']);
  for (const [name, svg] of [...Object.entries(scenes.sprites).map(([n, s]) => [n, s.svg]), ...Object.entries(scenes.themes).map(([n, t]) => [n, t.ground])]) {
    for (const [, tag] of svg.matchAll(/<([a-zA-Z]+)/g)) assert.ok(allowed.has(tag), `${name}: <${tag}>`);
    assert.doesNotMatch(svg, /NaN|undefined|href|\bon[a-z]+=|url\((?!#)/, name);
  }
});

test('the text colours read on ALLI APP\'s and allicoin.io\'s pages (4.5:1)', () => {
  const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  for (const [id, { accent }] of Object.entries(scenes.themes)) {
    assert.ok(ratio(accent.dark, '#1F222A') >= 4.5, `${id} dark ${ratio(accent.dark, '#1F222A')}`);
    assert.ok(ratio(accent.light, '#F5F5F5') >= 4.5, `${id} light ${ratio(accent.light, '#F5F5F5')}`);
  }
});
