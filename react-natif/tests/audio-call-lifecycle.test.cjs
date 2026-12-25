const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
const { BehaviorSubject } = require('rxjs');

require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
let slots = [], index = 0, cleanup, focusCleanup;
const react = {
  useRef: value => { const i = index++; return slots[i] ||= { current: value }; },
  useState: initial => { const i = index++; if (!(i in slots)) slots[i] = initial; return [slots[i], v => { slots[i] = v; }]; },
  useCallback: fn => fn,
  useEffect: fn => { cleanup = fn(); },
};
const CallingState = { IDLE: 'idle', JOINED: 'joined', LEFT: 'left', OFFLINE: 'offline', RECONNECTING: 'reconnecting', MIGRATING: 'migrating', RECONNECTING_FAILED: 'failed' };
let calls, requested, joinGate;
const makeCall = () => {
  const state$ = new BehaviorSubject(CallingState.IDLE);
  const track = { enabled: true };
  const stream = { getAudioTracks: () => [track] };
  const mediaStream$ = new BehaviorSubject(stream);
  const participants$ = new BehaviorSubject([]);
  const call = {
    state: { callingState$: state$, participants$, get callingState() { return state$.value; } },
    microphone: { track, enabled: 0, state: { mediaStream$, mediaStream: stream, rootMediaStream: stream }, enable: async () => { call.microphone.enabled++; } },
    events: [], sendCustomEvent: async event => { call.events.push(event); },
    join: async () => { if (joinGate) await joinGate; state$.next(CallingState.JOINED); participants$.next([{ userId: 'u1' }]); },
    leave: async () => { call.left++; state$.next(CallingState.LEFT); },
    endCall: async () => { call.ended++; },
    left: 0, ended: 0,
  };
  calls.push(call); return call;
};
const load = Module._load;
Module._load = function (request, parent, isMain) {
  const mocks = {
    react,
    'expo-router': { useFocusEffect: fn => { focusCleanup = fn(); } },
    '@stream-io/video-react-native-sdk': { CallingState },
    '@/lib/stream-api': { streamRequest: async (_path, _token, body) => { requested = body; return { callId: 'call-1', callType: 'default' }; } },
    '@/providers/StreamProvider': { useStreamConnection: () => async () => ({ user: { id: 'u1', name: 'Test Learner' }, getClerkToken: async () => 'clerk-token', client: { call: makeCall } }) },
  };
  return request in mocks ? mocks[request] : load.call(this, request, parent, isMain);
};
const { useAudioLesson } = require('../src/hooks/useAudioLesson.native.ts');
// This small test harness deliberately calls the hook without a React renderer.
// eslint-disable-next-line react-hooks/rules-of-hooks
const render = () => { index = 0; return useAudioLesson('es-u1-l1', 'es'); };
const tick = () => new Promise(resolve => setImmediate(resolve));
const reset = () => { slots = []; index = 0; calls = []; requested = undefined; joinGate = undefined; };

test('starts and joins selected lesson, talks while the button is held and ends the call', async () => {
  reset(); let ui = render();
  ui.start();
  assert.equal(render().status, 'loading');
  await tick(); ui = render();
  assert.deepEqual(requested, { lessonId: 'es-u1-l1', language: 'es' });
  assert.equal(ui.status, 'joined'); assert.equal(ui.userName, 'Test Learner'); assert.equal(ui.muted, true); assert.equal(ui.participantCount, 1);
  // The mic is opened once, then stays silent until the talk button is held.
  assert.equal(calls[0].microphone.enabled, 1); assert.equal(calls[0].microphone.track.enabled, false);
  ui.setTalking(true); ui = render();
  assert.equal(ui.muted, false); assert.equal(calls[0].microphone.track.enabled, true);
  ui.setTalking(false); ui = render();
  assert.equal(ui.muted, true); assert.equal(calls[0].microphone.track.enabled, false); assert.equal(calls[0].microphone.enabled, 1);
  // The teacher is told when the turn starts and ends, in order.
  assert.deepEqual(calls[0].events, [{ type: 'push_to_talk', state: 'start', seq: 1 }, { type: 'push_to_talk', state: 'end', seq: 2 }]);
  ui.end(); await tick(); ui = render();
  assert.equal(ui.status, 'ended'); assert.equal(calls[0].ended, 1); assert.equal(calls[0].left, 1);
  cleanup();
});

test('leaving the tab while join is in flight releases the call after joining', async () => {
  reset(); let release; joinGate = new Promise(resolve => { release = resolve; });
  const ui = render(); ui.start(); await tick();
  assert.equal(render().status, 'connecting');
  focusCleanup(); release(); await tick();
  assert.equal(calls[0].left, 1);
  assert.equal(render().status, 'ended');
  cleanup();
});

test('retry waits until a cancelled in-flight join has released its call', async () => {
  reset(); let release; joinGate = new Promise(resolve => { release = resolve; });
  render().start(); await tick();
  render().end();
  assert.equal(render().status, 'ended');
  render().start(); await tick();
  assert.equal(calls.length, 1);
  joinGate = undefined; release(); await tick(); await tick();
  assert.equal(calls[0].left, 1);
  assert.equal(calls.length, 2);
  assert.equal(render().status, 'joined');
  cleanup();
});
