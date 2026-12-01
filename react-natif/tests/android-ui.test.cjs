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
let handlers = new Map();
let route;
let wentBack = false;
let saved;
let safeEdges;
let stateValues = [];
let stateIndex = 0;
const mockReact = { ...React, useState(initial) {
  const index = stateIndex++;
  if (!(index in stateValues)) stateValues[index] = initial;
  return [stateValues[index], value => { stateValues[index] = value; }];
}, useEffect() {}, useMemo: fn => fn() };
const element = tag => function MockElement({ children, onPress, accessibilityLabel, edges, ...props }) {
  if (onPress && accessibilityLabel) handlers.set(accessibilityLabel, onPress);
  if (edges) safeEdges = edges;
  return React.createElement(tag, null, children);
};
const native = { Platform: { OS: 'android' }, View: element('div'), Text: element('span'), Pressable: element('button'), ScrollView: element('div'), Image: element('i'), TextInput: element('input'), useWindowDimensions: () => ({ width: 390, height: 844 }), StyleSheet: { create: value => value } };
const images = { materialIcons: { menu_book: 101 }, flagImages: { es: 1, fr: 2 }, images: { earth: 3, iconSearch: 4 } };
const store = { selectedLanguage: 'es', languageOwnerId: 'user-1', hasHydrated: true, completedLessonIds: [], completedPlanItemIds: [], xpToday: 15, streakDays: 12, completePlanItem() {}, setSelectedLanguage: (language, owner) => { saved = { language, owner }; } };
const router = { push: href => { route = href; }, replace: href => { route = href; }, canGoBack: () => true, back: () => { wentBack = true; } };
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  const mocks = {
    react: mockReact,
    'react-native': native,
    'react-native-safe-area-context': { SafeAreaView: element('div') },
    '@clerk/expo': { useUser: () => ({ user: { firstName: 'Jo' }, isLoaded: true }), useAuth: () => ({ isSignedIn: true, isLoaded: true, userId: 'user-1' }) },
    'expo-router': { router, Redirect: () => null },
    'expo-router/js-tabs': { useBottomTabBarHeight: () => 80 },
    'expo-symbols': { SymbolView: () => React.createElement('b', null, 'ios symbol') },
    '@/constants/images': images,
    '@/components/home/ContinueCard': { __esModule: true, default: () => null },
    '@/components/home/DailyGoalCard': { __esModule: true, default: () => null },
    '@/components/home/NextUpCard': { __esModule: true, default: () => null },
    '@/components/home/PlanList': { __esModule: true, default: () => null },
    '@/components/AppButton': { __esModule: true, default: ({ title, onPress }) => { handlers.set(title, onPress); return null; } },
    '@/components/BackButton': { __esModule: true, default: ({ onPress }) => { handlers.set('Back', onPress); return null; } },
    '@/components/LanguageCard': { __esModule: true, default: ({ language, onPress }) => { handlers.set(language.name, onPress); return null; } },
    '@/data/plan': { getCurrentCourse: () => ({ lesson: {}, unit: {} }), getTodayPlan: () => ({ items: [] }) },
    '@/store/learningStore': { DAILY_GOAL_XP: 20, useLearningStore: selector => selector(store), hasSelectedLanguageForUser: (language, owner, user) => !!language && (!owner || owner === user) },
    '@/theme': { colors: { neutrals: { background: '#fff', textPrimary: '#000', slate: '#aaa', textSecondary: '#aaa' }, semantic: { streak: '#f80' }, primary: { purple: '#60f' } }, shadows: {}, typography: { bodyMedium: {} } },
  };
  return request in mocks ? mocks[request] : originalLoad.call(this, request, parent, isMain);
};
const Home = require('../src/app/(tabs)/index.tsx').default;
const Profile = require('../src/app/(tabs)/profile.tsx').default;
const Selection = require('../src/app/language-selection.tsx').default;
const AppIcon = require('../src/components/AppIcon.tsx').default;
const render = component => { handlers = new Map(); stateIndex = 0; renderToStaticMarkup(React.createElement(component)); };

test('Home respects the top inset and both Home and Profile open language selection', () => {
  render(Home);
  assert.deepEqual(safeEdges, ['top']);
  handlers.get('Change language, current language Spanish')();
  assert.equal(route, '/language-selection');
  route = undefined;
  render(Profile);
  handlers.get('Change language')();
  assert.equal(route, '/language-selection');
});

test('changing a pending language only saves on confirmation and returns to prior screen', () => {
  stateValues = []; saved = undefined; wentBack = false;
  render(Selection);
  handlers.get('French')();
  assert.equal(saved, undefined);
  render(Selection);
  handlers.get('Continue with French')();
  assert.deepEqual(saved, { language: 'fr', owner: 'user-1' });
  assert.equal(wentBack, true);
  saved = undefined; wentBack = false; stateValues = [];
  render(Selection);
  handlers.get('French')();
  handlers.get('Back')();
  assert.equal(saved, undefined);
  assert.equal(wentBack, true);
});

test('Android renders bundled Material image and iOS uses native symbol', () => {
  native.Platform.OS = 'android';
  const image = AppIcon({ ios: 'book.fill', material: 'menu_book', color: '#123456', size: 25 });
  assert.equal(image.props.source, 101);
  assert.deepEqual(image.props.style, { width: 25, height: 25, tintColor: '#123456' });
  native.Platform.OS = 'ios';
  const symbol = AppIcon({ ios: 'book.fill', material: 'menu_book' });
  assert.equal(symbol.props.name, 'book.fill');
  native.Platform.OS = 'android';
});
