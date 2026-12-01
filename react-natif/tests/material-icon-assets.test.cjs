/* global __dirname */
const { test } = require('node:test');
const { Buffer } = require('node:buffer');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const sourcePath = path.join(__dirname, '../src/constants/images.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const iconBlock = source.match(/export const materialIcons = \{([\s\S]*?)\} as const/);

test('each bundled Material icon uses an existing relative PNG asset', () => {
  assert.ok(iconBlock, 'materialIcons declaration not found');
  const entries = [...iconBlock[1].matchAll(/\b([a-z_]+):\s*require\("([^"]+)"\)/g)];
  assert.ok(entries.length > 0, 'no Material icon assets found');
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const [, name, file] of entries) {
    assert.equal(file, `../../assets/icons/${name}.png`, `${name} should use its relative asset`);
    const bytes = fs.readFileSync(path.resolve(path.dirname(sourcePath), file));
    assert.ok(bytes.length > pngSignature.length, `${name} is empty`);
    assert.deepEqual(bytes.subarray(0, pngSignature.length), pngSignature, `${name} is not a PNG`);
  }
});
