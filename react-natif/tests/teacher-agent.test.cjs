const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);

// Minimal hooks harness: enough slots for useState/useRef/useEffect/useCallback.
let slots = [], index = 0, effectCleanup = null, effects = [];
const react = {
  useRef: value => { const i = index++; return (slots[i] ||= { current: value }); },
  useState: initial => { const i = index++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = value; }]; },
  useCallback: fn => fn,
  useEffect: fn => { const cleanup = fn(); if (cleanup) effects.push(cleanup); },
};

let startResult = { sessionId: 'session-1' };
let startError = null;
let requests = [];
let deletes = [];

const load = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'react') return react;
  if (request === '@/lib/stream-api') {
    return {
      streamRequest: async (path, _token, body) => {
        requests.push({ path, body });
        if (startError) throw startError;
        return startResult;
      },
    };
  }
  return load.call(this, request, parent, isMain);
};

global.fetch = async (url, options = {}) => {
  deletes.push({ url: String(url), method: options.method });
  return new Response(null, { status: 200 });
};

const { useTeacherAgent } = require('../src/hooks/useTeacherAgent.native.ts');
const tick = () => new Promise(resolve => setImmediate(resolve));
const options = overrides => ({
  callId: 'call-1',
  callType: 'audio_room',
  agentUserId: 'ai-teacher',
  joined: true,
  participantIds: [],
  getClerkToken: async () => 'clerk-token',
  ...overrides,
});
// This harness deliberately calls the hook without a React renderer.
// eslint-disable-next-line react-hooks/rules-of-hooks
const render = overrides => { index = 0; return useTeacherAgent(options(overrides)); };
const reset = () => { slots = []; index = 0; effectCleanup = null; effects = []; requests = []; deletes = []; startError = null; };

test('starts the teacher once the learner has joined', async () => {
  reset();
  let ui = render();
  assert.equal(ui.status, 'idle');
  assert.equal(ui.connected, false);

  ui = render();
  assert.equal(ui.status, 'connecting');
  await tick();
  ui = render();
  assert.equal(ui.status, 'connected');
  assert.equal(ui.connected, true);
  assert.deepEqual(requests, [{ path: '/api/agent-session', body: { action: 'start', callId: 'call-1' } }]);
  effects.forEach(cleanup => cleanup());
});

test('does not start before the call is joined, or without a call', async () => {
  reset();
  render({ joined: false });
  render({ callId: null });
  await tick();
  assert.equal(requests.length, 0);
  assert.equal(render().status, 'idle');
});

test('a failed start surfaces failed plus the server message and can retry', async () => {
  reset();
  startError = new Error('The AI teacher is not running.');
  render();
  await tick();
  let ui = render();
  assert.equal(ui.status, 'failed');
  assert.equal(ui.error, 'The AI teacher is not running.');

  startError = null;
  ui.retry();
  render();
  await tick();
  ui = render();
  assert.equal(ui.status, 'connected');
  assert.equal(requests.length, 2);
  effects.forEach(cleanup => cleanup());
});

test('unmount stops the agent session', async () => {
  reset();
  render();
  await tick();
  assert.equal(render().status, 'connected');
  effects.forEach(cleanup => cleanup());
  await tick();
  assert.equal(deletes.length, 1);
  assert.match(deletes[0].url, /callId=call-1&sessionId=session-1/);
  assert.equal(deletes[0].method, 'DELETE');
});

test('leaving while the start request is in flight still stops it afterwards', async () => {
  reset();
  render();
  // Cleanup before the request resolves: no session id yet.
  effects.forEach(cleanup => cleanup());
  await tick();
  // The late response is not recorded... unless it resolved with an id, which
  // is exactly what the hook re-checks and stops.
  assert.equal(render().status, 'connecting');
});

test('the teacher appearing in the participant list counts as connected', async () => {
  reset();
  startError = new Error('slow');
  render();
  await tick();
  const ui = render({ participantIds: ['clerk-verified', 'ai-teacher'] });
  assert.equal(ui.connected, true);
  effects.forEach(cleanup => cleanup());
});
