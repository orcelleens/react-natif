const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getSocialAuthMessage } = require('../src/lib/socialAuth.ts');

const result = (overrides = {}) => ({
  createdSessionId: null,
  authSessionResult: { type: 'success', url: 'myapp://sso-callback' },
  ...overrides,
});

test('closing the browser does not show an error even with stale resources', () => {
  for (const type of ['cancel', 'dismiss']) {
    assert.equal(getSocialAuthMessage(result({
      authSessionResult: { type },
      signIn: { status: 'needs_second_factor' },
    })), '');
  }
});

test('shows the requirements of a transferred sign-up', () => {
  const message = getSocialAuthMessage(result({
    signIn: { status: 'needs_first_factor', firstFactorVerification: { status: 'transferable' } },
    signUp: { status: 'missing_requirements', missingFields: ['first_name', 'last_name'], unverifiedFields: ['email_address'] },
  }));
  assert.match(message, /provide first name, last name/);
  assert.match(message, /verify email address/);
});

test('explains missing requirements for a standalone sign-up', () => {
  const message = getSocialAuthMessage(result({
    signUp: { status: 'missing_requirements', missingFields: ['first_name'], unverifiedFields: ['email_address'] },
  }));
  assert.match(message, /provide first name/);
  assert.match(message, /verify email address/);
});

test('explains sign-in verification and password requirements', () => {
  for (const status of ['needs_second_factor', 'needs_client_trust']) {
    assert.match(getSocialAuthMessage(result({ signIn: { status } })), /verification/);
  }
  assert.match(getSocialAuthMessage(result({ signIn: { status: 'needs_new_password' } })), /new password/);
  assert.match(getSocialAuthMessage(result({ signIn: { status: 'needs_protect_check' } })), /security check/);
});

test('handles unavailable browser, unstarted flow, and missing session activation', () => {
  assert.match(getSocialAuthMessage(result({ authSessionResult: null })), /not ready/);
  assert.match(getSocialAuthMessage(result({ authSessionResult: { type: 'locked' } })), /Could not open/);
  assert.match(getSocialAuthMessage(result({ createdSessionId: 'session' })), /activate/);
  assert.match(getSocialAuthMessage(result()), /did not complete/);
});
