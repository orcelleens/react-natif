/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return resolve.call(this, request.startsWith('@/') ? path.join(__dirname, '../src', request.slice(2)) : request, parent, ...rest);
};
for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, filename);
}
const handlers = new Map();
const native = {
  Platform: { OS: 'web' },
  StyleSheet: { create: value => value },
  View: ({ children, accessibilityRole, accessibilityLabel }) => React.createElement('div', { role: accessibilityRole, 'aria-label': accessibilityLabel }, children),
  Text: ({ children }) => React.createElement('span', null, children),
  Image: () => null,
  TextInput: ({ accessibilityLabel, placeholder }) => React.createElement('input', { 'aria-label': accessibilityLabel, placeholder }),
  Pressable: ({ children, accessibilityRole, accessibilityLabel, accessibilityState, onPress }) => {
    handlers.set(accessibilityLabel, onPress);
    return React.createElement('button', { role: accessibilityRole, 'aria-label': accessibilityLabel, 'aria-selected': accessibilityState?.selected }, children);
  },
};
const PlatformPressable = ({ children, accessibilityLabel, href, onPress, ...props }) => {
  handlers.set(accessibilityLabel, onPress);
  return React.createElement('a', { href, 'aria-label': accessibilityLabel, 'aria-current': props['aria-current'] }, children);
};
const shared = value => ({ get: () => value, set: () => {} });
const animation = {
  __esModule: true, default: { View: native.View },
  Easing: { bezier: () => () => {} }, Extrapolation: { CLAMP: 'clamp' },
  interpolate: () => 0, useAnimatedStyle: fn => fn(), useDerivedValue: fn => ({ get: fn }),
  useReducedMotion: () => true, useSharedValue: shared, withTiming: value => value,
};
const tabs = [
  { name: 'index', label: 'Home' }, { name: 'learn', label: 'Learn' },
  { name: 'ai-teacher', label: 'AI Teacher' }, { name: 'chat', label: 'Chat' }, { name: 'profile', label: 'Profile' },
];
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  const mocks = {
    'react-native': native,
    'react-native-reanimated': animation,
    'expo-router/js-tabs': { BottomTabBarHeightCallbackContext: React.createContext(undefined) },
    'expo-router/react-navigation': { PlatformPressable, useLinkBuilder: () => ({ buildHref: (name, params) => (name === 'index' ? '/' : `/${name}`) + (params?.test ? `?test=${params.test}` : '') }) },
    '@/components/TabIcon': { __esModule: true, default: () => null },
    '@/constants/tabs': { TABS: tabs, TAB_BAR_BOTTOM_MARGIN: 8, TAB_BAR_INDICATOR_SIZE: 44 },
    '@/constants/images': { images: {} },
    '@/theme': { cn: (...values) => values.filter(Boolean).join(' '), colors: { primary: { purple: '#123' }, neutrals: { border: '#ddd', placeholder: '#bbb', textPrimary: '#000' } }, radius: { lg: 10 }, shadows: {}, typography: { bodyLarge: {} } },
  };
  return request in mocks ? mocks[request] : originalLoad.call(this, request, parent, isMain);
};
const TabBar = require('../src/components/TabBar.tsx').default;
const AuthField = require('../src/components/AuthField.tsx').default;
let prevented = false, navigated = [], emitted = [];
const props = {
  state: { index: 0, routes: tabs.map((tab, i) => ({ key: `${tab.name}-key`, name: tab.name, params: i === 1 ? { test: 'value' } : undefined })) },
  insets: { bottom: 0 },
  emitter: { emit: event => { emitted.push(event); return { defaultPrevented: prevented }; } },
  navigateToTab: key => { navigated.push(key); },
};
const renderTabBar = () => { handlers.clear(); emitted = []; navigated = []; return renderToStaticMarkup(React.createElement(TabBar, props)); };

test('web exposes navigation links with current page instead of ARIA tabs', () => {
  native.Platform.OS = 'web';
  const html = renderTabBar();
  assert.match(html, /role="navigation"/);
  assert.equal((html.match(/<a /g) || []).length, 5);
  assert.match(html, /href="\/learn\?test=value"/);
  assert.match(html, /aria-label="Home" aria-current="page"/);
  assert.doesNotMatch(html, /role="tab"|aria-selected=/);
});

test('tabPress remains preventable on web and native, including the focused tab', () => {
  for (const platform of ['web', 'android']) {
    native.Platform.OS = platform; prevented = true;
    const html = renderTabBar();
    handlers.get('Learn')();
    assert.deepEqual(emitted[0], { type: 'tabPress', target: 'learn-key', canPreventDefault: true });
    assert.deepEqual(navigated, []);
    prevented = false;
    handlers.get('Learn')();
    assert.deepEqual(navigated, ['learn-key']);
    handlers.get('Home')();
    assert.equal(emitted.length, 3);
    assert.deepEqual(navigated, ['learn-key']);
    if (platform === 'android') {
      assert.equal((html.match(/role="tab"/g) || []).length, 5);
      assert.match(html, /aria-selected="true"/);
      assert.doesNotMatch(html, /<a |role="navigation"/);
    }
  }
});

test('auth inputs have the visible label as their accessible name', () => {
  for (const label of ['Email', 'Password']) {
    const html = renderToStaticMarkup(React.createElement(AuthField, { label, placeholder: 'placeholder' }));
    assert.match(html, new RegExp(`<input aria-label="${label}" placeholder="placeholder"`));
  }
});
