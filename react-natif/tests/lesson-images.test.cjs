/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request.startsWith('@/assets/')) {
    const filename = path.join(__dirname, '..', request.slice(2));
    assert.ok(fs.existsSync(filename), `Missing asset: ${request}`);
    return request;
  }
  if (request.startsWith('../../assets/icons/')) return request;
  return originalLoad.call(this, request, parent, isMain);
};
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
};
const { getLessonImage } = require('../src/constants/images.ts');

test('lesson titles resolve to bundled topic images, not the prior lesson or a generic fallback', () => {
  const cases = {
    'Greetings & Introductions': 'greetings.jpg', 'Bonjour & Introductions': 'greetings.jpg',
    'Polite Greetings': 'greetings.jpg', Introductions: 'greetings.jpg',
    'At the Café': 'cafe.jpg', 'At the Bakery & Café': 'cafe.jpg', 'Ordering Food & Drinks': 'cafe.jpg',
    'Daily Life': 'daily-life.jpg', 'Travel & Directions': 'travel.jpg', Shopping: 'shopping.jpg',
  };
  for (const [title, filename] of Object.entries(cases)) {
    assert.ok(getLessonImage(title).endsWith(`/lessons/${filename}`), title);
  }
  assert.ok(getLessonImage('An unknown topic').endsWith('/palace.png'));
});
