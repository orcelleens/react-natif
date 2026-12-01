/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
  };
}
let stored = null;
const storage = {
  getItem: async () => stored,
  setItem: async (_key, value) => { stored = value; },
  removeItem: async () => { stored = null; },
};
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@react-native-async-storage/async-storage') return { __esModule: true, default: storage };
  if (request === 'react-native') return { Platform: { OS: 'android' } };
  return originalLoad.call(this, request, parent, isMain);
};
const { useLearningStore } = require(path.join(__dirname, '../src/store/learningStore.ts'));

test('language changes persist and do not erase learning progress', async () => {
  await useLearningStore.persist.rehydrate();
  useLearningStore.getState().completePlanItem({ id: 'es-plan', lessonId: 'es-lesson', xpReward: 5 });
  useLearningStore.getState().setActiveLesson('es', 'es-lesson');
  useLearningStore.getState().setSelectedLanguage('fr', 'user-1');
  const snapshot = stored;
  assert.equal(JSON.parse(snapshot).state.selectedLanguage, 'fr');
  useLearningStore.setState({ selectedLanguage: null, completedLessonIds: [], activeLessonIds: {} });
  // Restore the saved value, as it would be after restarting the app.
  stored = snapshot;
  await useLearningStore.persist.rehydrate();
  const state = useLearningStore.getState();
  assert.equal(state.selectedLanguage, 'fr');
  assert.equal(state.languageOwnerId, 'user-1');
  assert.deepEqual(state.completedLessonIds, ['es-lesson']);
  assert.deepEqual(state.activeLessonIds, { es: 'es-lesson' });
});
