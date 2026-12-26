/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return resolveFilename.call(this, request.startsWith('@/') ? path.join(__dirname, '../src', request.slice(2)) : request, parent, ...rest);
};
for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, filename);
  };
}
const { lessons, getLessonById, getLessonsByUnit } = require('../src/data/lessons.ts');
const { languages, getLanguageByCode } = require('../src/data/languages.ts');
const { getUnitsByLanguage } = require('../src/data/units.ts');
const { getCurrentLesson } = require('../src/data/plan.ts');
let selectedLanguage = 'ja';
let selectedId = '';
let pushed;
let active;
let activeIds = {};
let handlers = new Map();
const element = tag => function MockElement({ children, onPress, disabled, accessibilityLabel }) {
  if (onPress && accessibilityLabel) handlers.set(accessibilityLabel, onPress);
  return React.createElement(tag, { disabled }, children);
};
let showModalContents = false;
let modalVisible = false;
const Modal = ({ visible, children }) => { modalVisible = visible; return showModalContents ? children : null; };
const native = { View: element('div'), Text: element('span'), Pressable: element('button'), ScrollView: element('div'), Image: element('div'), Modal, useWindowDimensions: () => ({ width: 390, height: 844 }), StyleSheet: { create: value => value } };
require.extensions['.ts'] ||= (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
const captionsModule = require('../src/lib/captions.ts');
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  const mocks = {
    'react-native': native,
    '@/lib/captions': captionsModule,
    '@clerk/expo': { useUser: () => ({ user: { fullName: 'Test Learner' } }) },
    '@/hooks/useAudioLesson': { useAudioLesson: () => ({ available: true, status: 'idle', muted: true, busy: false, error: null, userName: null, participantCount: 0, captions: { teacher: null, learner: null }, start() {}, setTalking() {}, end() {} }) },
    'react-native-safe-area-context': { SafeAreaView: element('div') },
    'expo-router': { useLocalSearchParams: () => ({ id: selectedId }), router: { push: href => { pushed = href; }, replace: () => {} }, Redirect: ({ href }) => React.createElement('span', null, `redirect:${href}`) },
    'expo-router/js-tabs': { useBottomTabBarHeight: () => 80 },
    '@/components/AppIcon': { __esModule: true, default: () => null },
    '@/components/lessons/LessonImage': { __esModule: true, default: ({ title }) => React.createElement('span', { 'data-lesson-image': title }) },
    '@/constants/images': { images: { audioTeacherScene: 1, teacherPortrait: 2 } },
    '@/data/languages': { getLanguageByCode },
    '@/data/lessons': { getLessonById, getLessonsByUnit },
    '@/data/units': { getUnitsByLanguage },
    '@/data/plan': { getCurrentLesson },
    '@/store/learningStore': { useLearningStore: selector => selector({ selectedLanguage, completedLessonIds: [], activeLessonIds: activeIds, setActiveLesson: (language, id) => { active = { language, id }; activeIds = { ...activeIds, [language]: id }; } }) },
    '@/theme': { colors: { neutrals: { textPrimary: '#000' } } },
  };
  return request in mocks ? mocks[request] : originalLoad.call(this, request, parent, isMain);
};
const Learn = require('../src/app/(tabs)/learn/index.tsx').default;
const Screen = require('../src/app/(tabs)/ai-teacher/[id].tsx').default;
const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

test('every language lists at least five lessons and every card opens its own ID', () => {
  for (const language of languages) {
    selectedLanguage = language.code;
    handlers = new Map();
    renderToStaticMarkup(React.createElement(Learn));
    const items = lessons.filter(item => item.languageCode === language.code);
    assert.ok(items.length >= 5, language.name);
    for (const item of items) {
      const handler = [...handlers.entries()].find(([label]) => label.includes(item.title) && label.startsWith('Lesson '));
      assert.ok(handler, `missing card: ${item.id}`);
      pushed = undefined; active = undefined;
      handler[1]();
      assert.deepEqual(pushed, { pathname: '/ai-teacher/[id]', params: { id: item.id } });
      assert.deepEqual(active, { language: language.code, id: item.id });
      const selectedMarkup = renderToStaticMarkup(React.createElement(Learn));
      assert.ok(selectedMarkup.includes(`data-lesson-image="${escapeHtml(item.title)}"`), `${item.id}: wrong Learn image`);
    }
  }
});

test('selected lesson updates the Learn title and image after opening it', () => {
  selectedLanguage = 'es'; activeIds = {}; handlers = new Map();
  renderToStaticMarkup(React.createElement(Learn));
  const items = lessons.filter(item => item.languageCode === 'es');
  const target = items.find(item => item.title === 'At the Café');
  const handler = [...handlers.entries()].find(([label]) => label.includes(target.title));
  assert.ok(handler);
  handler[1]();
  const html = renderToStaticMarkup(React.createElement(Learn));
  assert.match(html, /data-lesson-image="At the Café"/);
  assert.ok(html.includes(target.title));
});

test('every lesson renders its own language, title, goals, phrases and teacher context', () => {
  for (const item of lessons) {
    selectedLanguage = item.languageCode;
    selectedId = item.id;
    showModalContents = true;
    const html = renderToStaticMarkup(React.createElement(Screen));
    showModalContents = false;
    assert.equal(modalVisible, false);
    const expected = [getLanguageByCode(item.languageCode).name, item.title, ...item.goals.map(goal => goal.description), ...item.phrases.flatMap(phrase => [phrase.text, phrase.translation]), item.aiTeacher.personaName, item.aiTeacher.role, item.aiTeacher.scenario, item.aiTeacher.openingLine, item.aiTeacher.openingTranslation, ...item.aiTeacher.coachingTips];
    for (const text of expected) assert.ok(html.includes(escapeHtml(text)), `${item.id}: missing ${text}`);
    assert.match(html, /Ready to start/);
    assert.match(html, /AI teacher waiting/);
  }
});
