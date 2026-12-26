/* global __dirname */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return resolve.call(this, request.startsWith('@/') ? path.join(__dirname, '../src', request.slice(2)) : request, parent, ...rest);
};
for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => module._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText,
    filename,
  );
}

let signedIn = true;
let memberIds = ['clerk-verified', 'ai-teacher'];
let permissions;
let membershipUpdate;
let requestedUrl;
let requestedBody;
let startedSessions = 0;
let captionsStarted = 0;
let captionsFail = false;
let stopRequests = 0;

let agentUsers;
const stream = {
  upsertUsers: async users => { agentUsers = users; },
  video: {
    call: () => ({
      get: async () => ({ members: memberIds.map(user_id => ({ user_id })), metadata: {} }),
      updateCallMembers: async request => { membershipUpdate = request; },
      updateUserPermissions: async request => { permissions = request; },
      startClosedCaptions: async () => { captionsStarted += 1; if (captionsFail) throw new Error('captions unavailable'); },
    }),
  },
};

const load = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@/server/stream') {
    return {
      authenticateStreamRequest: async () => (signedIn ? { stream, apiKey: 'public-key', user: { id: 'clerk-verified', name: 'Learner' } } : null),
      jsonResponse: (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } }),
    };
  }
  return load.call(this, request, parent, isMain);
};

const realFetch = global.fetch;
global.fetch = async (url, options = {}) => {
  requestedUrl = String(url);
  requestedBody = options.body ? JSON.parse(options.body) : undefined;
  if (String(url).includes('/sessions') && (!options.method || options.method === 'POST')) {
    startedSessions += 1;
    return Response.json({ session_id: 'session-1', call_id: 'call-1', session_started_at: '2025-01-01T00:00:00Z' }, { status: 201 });
  }
  if (options.method === 'DELETE' || /sessions\/[^/]+$/.test(String(url))) stopRequests += 1;
  return new Response(null, { status: 202 });
};

const agentSession = require('../src/app/api/agent-session+api.ts');
const request = (body, method = 'POST') => new Request('http://localhost/api/agent-session', { method, body: body ? JSON.stringify(body) : undefined });

test('start proxies to the agent server and grants the teacher admin + send-audio', async () => {
  process.env.VISION_AGENT_URL = 'http://agent.test:9000';
  signedIn = true; permissions = undefined; membershipUpdate = undefined; requestedUrl = undefined; startedSessions = 0;
  const response = await agentSession.POST(request({ action: 'start', callId: 'call-1' }));
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { sessionId: 'session-1' });
  // The app never sees a secret: it only sees the session id.
  assert.equal(response.headers.get('cache-control'), 'no-store');

  // The teacher's Stream user is created so the member upsert is valid.
  assert.equal(agentUsers[0].id, 'ai-teacher');
  // audio_room admin role + explicit publish capability for the teacher.
  assert.equal(membershipUpdate.update_members[0].user_id, 'ai-teacher');
  assert.equal(membershipUpdate.update_members[0].role, 'admin');
  assert.deepEqual(permissions, { user_id: 'ai-teacher', grant_permissions: ['send-audio'] });

  assert.equal(requestedUrl, 'http://agent.test:9000/calls/call-1/sessions');
  assert.deepEqual(requestedBody, { call_type: 'audio_room' });
  assert.equal(startedSessions, 1);
});

test('stop proxies the session delete', async () => {
  process.env.VISION_AGENT_URL = 'http://agent.test:9000';
  signedIn = true; requestedUrl = undefined; stopRequests = 0;
  const response = await agentSession.POST(request({ action: 'stop', callId: 'call-1', sessionId: 'session-1' }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { stopped: true });
  assert.equal(requestedUrl, 'http://agent.test:9000/calls/call-1/sessions/session-1');
  assert.equal(stopRequests, 1);
});

test('unmount cleanup can stop the teacher over DELETE', async () => {
  process.env.VISION_AGENT_URL = 'http://agent.test:9000';
  signedIn = true; requestedUrl = undefined; stopRequests = 0;
  const response = await agentSession.DELETE(new Request('http://localhost/api/agent-session?callId=call-1&sessionId=session-1', { method: 'DELETE' }));
  assert.equal(response.status, 200);
  assert.equal(requestedUrl, 'http://agent.test:9000/calls/call-1/sessions/session-1');
  assert.equal(stopRequests, 1);
});

test('unauthenticated callers and strangers cannot start the teacher', async () => {
  process.env.VISION_AGENT_URL = 'http://agent.test:9000';
  signedIn = false; startedSessions = 0;
  assert.equal((await agentSession.POST(request({ action: 'start', callId: 'call-1' }))).status, 401);
  assert.equal((await agentSession.DELETE(new Request('http://localhost/api/agent-session?callId=c&sessionId=s', { method: 'DELETE' }))).status, 401);
  assert.equal(startedSessions, 0);

  signedIn = true; memberIds = ['someone-else'];
  const forbidden = await agentSession.POST(request({ action: 'start', callId: 'call-1' }));
  assert.equal(forbidden.status, 403);
  assert.equal(startedSessions, 0);
  memberIds = ['clerk-verified', 'ai-teacher'];
});

test('start also turns on live captions for the call', async () => {
  process.env.VISION_AGENT_URL = 'http://agent.test:9000';
  signedIn = true; memberIds = ['clerk-verified', 'ai-teacher']; captionsStarted = 0; captionsFail = false;
  const response = await agentSession.POST(request({ action: 'start', callId: 'call-1' }));
  assert.equal(response.status, 201);
  assert.equal(captionsStarted, 1);
});

test('the teacher still starts when live captions cannot', async () => {
  process.env.VISION_AGENT_URL = 'http://agent.test:9000';
  signedIn = true; memberIds = ['clerk-verified', 'ai-teacher']; captionsStarted = 0; captionsFail = true; startedSessions = 0;
  const response = await agentSession.POST(request({ action: 'start', callId: 'call-1' }));
  captionsFail = false;
  assert.equal(response.status, 201);
  assert.equal(startedSessions, 1);
});

test('bad payloads are rejected before any network call', async () => {
  signedIn = true; requestedUrl = undefined;
  assert.equal((await agentSession.POST(request({ action: 'explode', callId: 'call-1' }))).status, 400);
  assert.equal((await agentSession.POST(request({ action: 'start' }))).status, 400);
  assert.equal((await agentSession.POST(request({ action: 'stop', callId: 'call-1' }))).status, 400);
  assert.equal(requestedUrl, undefined);
  global.fetch = realFetch;
});
