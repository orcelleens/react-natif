/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const fs = require('node:fs');

// Load the project's TypeScript data and its @/ aliases without a test framework.
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return resolveFilename.call(this, request.startsWith('@/') ? path.join(__dirname, '../src', request.slice(2)) : request, parent, ...rest);
};
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  module._compile(output, filename);
};

const { languages } = require('../src/data/languages.ts');
const { lessons, getLessonsByUnit } = require('../src/data/lessons.ts');
const { getUnitsByLanguage } = require('../src/data/units.ts');

test('every language has consistent units and at least five selectable lessons', () => {
  for (const language of languages) {
    const units = getUnitsByLanguage(language.code);
    const items = units.flatMap(unit => getLessonsByUnit(unit.id));
    assert.ok(items.length >= 5, language.name);
    assert.ok(items.every(lesson => lesson.languageCode === language.code));
    for (const unit of units) {
      assert.deepEqual(getLessonsByUnit(unit.id).map(lesson => lesson.id), unit.lessonIds);
    }
  }
});

test('new language courses have five complete, uniquely identified lessons', () => {
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
  for (const code of ['ko', 'de', 'zh']) {
    const items = lessons.filter(lesson => lesson.languageCode === code);
    assert.equal(items.length, 5);
    for (const lesson of items) {
      assert.ok(lesson.goals.length && lesson.vocabulary.length && lesson.phrases.length && lesson.activities.length);
      assert.ok(lesson.aiTeacher.scenario && lesson.aiTeacher.systemPrompt && lesson.aiTeacher.openingLine);
    }
  }
});
