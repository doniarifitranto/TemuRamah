import test from 'node:test';
import assert from 'node:assert/strict';
import { emailError, passwordErrors } from '../src/auth-validation.js';

test('email validation catches empty and malformed addresses', () => {
  assert.ok(emailError(''));
  assert.ok(emailError('person@'));
  assert.equal(emailError(' person@example.com '), '');
});

test('sign-up password reports every unmet requirement', () => {
  assert.equal(passwordErrors('short', true).length, 3);
  assert.deepEqual(passwordErrors('Password!', true), []);
  assert.ok(passwordErrors('password!', true).some((error) => error.includes('kapital')));
  assert.ok(passwordErrors('Password1', true).some((error) => error.includes('khusus')));
});

test('sign-in accepts existing password formats but requires a value', () => {
  assert.deepEqual(passwordErrors('legacy', false), []);
  assert.ok(passwordErrors('', false).length);
});
