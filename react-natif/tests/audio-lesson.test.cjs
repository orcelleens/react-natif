/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

const lesson = {
  id: 'es-test', languageCode: 'es', title: 'Ordering coffee', subtitle: 'Practise ordering',
  goals: [{ id: 'goal-1', description: 'Order politely' }],
  phrases: [{ id: 'phrase-1', text: 'Un café', translation: 'A coffee', pronunciation: 'oon kah-FEH' }],
  aiTeacher: { personaName: 'Sofia', role: 'Spanish tutor', openingLine: '¿Qué desea?', openingTranslation: 'What would you like?', scenario: 'At a café', coachingTips: ['Say please.'] },
};
let captions = { teacher: null, learner: null };
let selectedId = 'es-test';
let selectedLanguage = 'es';
let destination = '';
const element = tag => function MockElement({ children, onPress, disabled, accessibilityLabel }) {
  return React.createElement(tag, { onClick: onPress, disabled, 'aria-label': accessibilityLabel }, children);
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
    '@/hooks/useAudioLesson': { useAudioLesson: () => ({ available: true, status: 'idle', muted: true, busy: false, error: null, userName: null, participantCount: 0, captions, start() {}, setTalking() {}, end() {} }) },
    'react-native-safe-area-context': { SafeAreaView: element('div') },
    'expo-router': { useLocalSearchParams: () => ({ id: selectedId }), router: { replace: href => { destination = href; } }, Redirect: ({ href }) => React.createElement('span', null, `redirect:${href}`) },
    'expo-router/js-tabs': { useBottomTabBarHeight: () => 80 },
    '@/components/AppIcon': { __esModule: true, default: () => null },
    '@/constants/images': { images: { audioTeacherScene: 1, teacherPortrait: 2 } },
    '@/data/languages': { getLanguageByCode: () => ({ name: 'Spanish' }) },
    '@/data/lessons': { getLessonById: id => id === lesson.id ? lesson : undefined },
    '@/store/learningStore': { useLearningStore: selector => selector({ selectedLanguage }) },
    '@/hooks/useTeacherAgent': { useTeacherAgent: () => ({ status: 'idle', error: null, connected: false, retry() {} }) },
  };
  return request in mocks ? mocks[request] : originalLoad.call(this, request, parent, isMain);
};
require.extensions['.tsx'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  module._compile(output, filename);
};
const Screen = require(path.join(__dirname, '../src/app/(tabs)/ai-teacher/[id].tsx')).default;

test('audio lesson displays the selected lesson and its teacher context', () => {
  selectedId = 'es-test'; selectedLanguage = 'es';
  const main = renderToStaticMarkup(React.createElement(Screen));
  assert.equal(modalVisible, false);
  assert.match(main, /View lesson details/);
  assert.doesNotMatch(main, /Lesson goals/);
  showModalContents = true;
  const html = renderToStaticMarkup(React.createElement(Screen));
  showModalContents = false;
  for (const text of ['Spanish', 'Ordering coffee', 'Order politely', 'Un café', 'A coffee', 'Sofia', '¿Qué desea?', 'What would you like?', 'At a café']) {
    assert.ok(html.includes(text), `missing ${text}`);
  }
  assert.match(html, /Ready to start/);
  // The idle agent state is surfaced next to the call status.
  assert.match(html, /AI teacher waiting/);
  assert.match(html, /Hold to talk/);
  assert.match(html, /Start the call to talk/);
  assert.match(html, /End audio call/);
  assert.doesNotMatch(html, /Show lesson translation|Translation (on|off)/);
  assert.match(html, /disabled=""/);
});

test('unknown lessons or a different selected language return to Learn', () => {
  selectedId = 'missing'; selectedLanguage = 'es';
  assert.match(renderToStaticMarkup(React.createElement(Screen)), /redirect:\/learn/);
  selectedId = 'es-test'; selectedLanguage = 'fr';
  assert.match(renderToStaticMarkup(React.createElement(Screen)), /redirect:\/learn/);
  assert.equal(destination, '');
});

test('live captions replace the opening line and show what the learner said', () => {
  selectedId = 'es-test'; selectedLanguage = 'es';
  captions = { teacher: { speaker: 'teacher', id: 1, seq: 2, text: 'Très bien, répète : un café.', fromAgent: true }, learner: { speaker: 'learner', id: 1, seq: 0, text: 'un café', fromAgent: false } };
  try {
    const html = renderToStaticMarkup(React.createElement(Screen));
    assert.match(html, /Très bien, répète : un café\./);
    assert.match(html, /Test Learner/);
    assert.match(html, /un café/);
    assert.doesNotMatch(html, /What would you like\?/);
  } finally { captions = { teacher: null, learner: null }; }
});

test('before anyone speaks the bubble shows the lesson opening line', () => {
  selectedId = 'es-test'; selectedLanguage = 'es';
  const html = renderToStaticMarkup(React.createElement(Screen));
  assert.match(html, /¿Qué desea\?/);
  assert.match(html, /What would you like\?/);
});
