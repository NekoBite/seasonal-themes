/** `npm run scenes`: writes festive/festive-scenes.json from art/. test/scenes.test.js fails when it is out of date. */
import { writeFileSync } from 'node:fs';
import { buildScenes } from './scenes.js';

const text = `${JSON.stringify(buildScenes())}\n`;
writeFileSync(new URL('../festive/festive-scenes.json', import.meta.url), text);
console.log(`festive/festive-scenes.json: ${Math.round(text.length / 1024)} KB`);
