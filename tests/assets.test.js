import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENEMIES } from '../core.js';
const root = new URL('../', import.meta.url);
test('every statue has a real sourced image and an edition label', () => {
  for (const e of ENEMIES) {
    assert.match(e.imageSource, /^https:\/\/cdn\.wikimg\.net\/en\/zeldawiki\/images\//);
    assert.ok(e.imageEdition.length > 5);
    if (e.image.startsWith('assets/')) assert.ok(existsSync(new URL(e.image, root)), e.name);
    else assert.equal(e.image, e.imageSource);
  }
});
test('all local files in the offline manifest exist', () => {
  const files = JSON.parse(readFileSync(new URL('precache.json', root), 'utf8'));
  for (const file of files.filter(p => !p.startsWith('https:'))) assert.ok(existsSync(new URL(file, root)), file);
  for (const e of ENEMIES) assert.ok(files.includes(e.image), `Missing from offline manifest: ${e.name}`);
});
test('phone app icons have the declared sizes', () => {
  for (const size of [180, 192, 512]) {
    const png = readFileSync(new URL(`assets/icon-${size}.png`, root));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});
