const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
let valid = false, lookedUp;
const clerk = {
  authenticateRequest: async (_request, options) => {
    assert.equal(options.acceptsToken, 'session_token');
    return valid ? { isAuthenticated: true, toAuth: () => ({ userId: 'clerk-subject' }) } : { isAuthenticated: false };
  },
  users: { getUser: async id => { lookedUp = id; return { firstName: 'Alex', lastName: 'Learner' }; } },
};
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@clerk/backend') return { createClerkClient: () => clerk };
  if (request === '@stream-io/node-sdk') return { StreamClient: class { constructor(apiKey) { this.apiKey = apiKey; } } };
  return originalLoad.call(this, request, parent, isMain);
};
const { authenticateStreamRequest } = require('../src/server/stream.ts');

test('only a verified Clerk bearer session supplies the Stream user ID', async () => {
  process.env.CLERK_SECRET_KEY = 'test-only';
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY = 'test-only';
  process.env.STREAM_API_KEY = 'test-only';
  process.env.STREAM_API_SECRET = 'test-only';
  const request = headers => new Request('https://example.test/api/stream/token', { method: 'POST', headers });
  assert.equal(await authenticateStreamRequest(request({ Cookie: '__session=test' })), null);
  valid = false;
  assert.equal(await authenticateStreamRequest(request({ Authorization: 'Bearer invalid' })), null);
  assert.equal(lookedUp, undefined);
  valid = true;
  const session = await authenticateStreamRequest(request({ Authorization: 'Bearer valid' }));
  assert.equal(lookedUp, 'clerk-subject');
  assert.deepEqual(session.user, { id: 'clerk-subject', name: 'Alex Learner' });
});
