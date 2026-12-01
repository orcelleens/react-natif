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
for (const extension of ['.ts', '.tsx']) require.extensions[extension] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, filename);
let signedIn = true;
let upserted;
let callData;
let tokenRequest;
const stream = {
  upsertUsers: async users => { upserted = users; },
  generateUserToken: data => { tokenRequest = data; return 'stream-token'; },
  video: { call: (type, id) => ({ getOrCreate: async data => { callData = { type, id, ...data }; } }) },
};
const load = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@/server/stream') return { authenticateStreamRequest: async () => signedIn ? { stream, apiKey: 'public-key', user: { id: 'clerk-verified', name: 'Learner' } } : null, jsonResponse: (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } }) };
  return load.call(this, request, parent, isMain);
};
const token = require('../src/app/api/stream/token+api.ts');
const call = require('../src/app/api/stream/call+api.ts');
const post = body => new Request('http://localhost/api/stream/call', { method: 'POST', body: JSON.stringify(body) });

test('token is derived from authenticated user and responses are not cached', async () => {
  signedIn = true;
  const response = await token.POST(post({ userId: 'attacker' }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(tokenRequest, { user_id: 'clerk-verified', validity_in_seconds: 3600 });
  assert.equal(upserted[0].id, 'clerk-verified');
  assert.deepEqual(await response.json(), { apiKey: 'public-key', user: { id: 'clerk-verified', name: 'Learner' }, token: 'stream-token' });
});

test('call validates lesson/language, uses verified user and disables video', async () => {
  signedIn = true; callData = undefined;
  const invalid = await call.POST(post({ lessonId: 'es-u1-l1', language: 'fr' }));
  assert.equal(invalid.status, 400);
  assert.equal(callData, undefined);
  const response = await call.POST(post({ lessonId: 'es-u1-l1', language: 'es', userId: 'attacker' }));
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.callType, 'default');
  assert.equal(result.callId, callData.id);
  assert.equal(callData.data.created_by_id, 'clerk-verified');
  assert.deepEqual(callData.data.members, [{ user_id: 'clerk-verified' }]);
  assert.deepEqual(callData.data.settings_override.video, { enabled: false, camera_default_on: false });
  assert.equal(callData.data.settings_override.audio.mic_default_on, false);
  assert.equal(callData.data.custom.lesson_id, 'es-u1-l1');
  assert.equal(callData.data.custom.language, 'es');
});

test('unauthenticated callers cannot create calls or receive tokens', async () => {
  signedIn = false; callData = undefined;
  assert.equal((await token.POST(post({}))).status, 401);
  assert.equal((await call.POST(post({ lessonId: 'es-u1-l1', language: 'es' }))).status, 401);
  assert.equal(callData, undefined);
});
