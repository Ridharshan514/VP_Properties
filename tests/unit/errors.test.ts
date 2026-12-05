import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getErrorMessage } from '../../src/lib/errors.ts';

describe('getErrorMessage', () => {
  it('extracts message from Error instances', () => {
    assert.equal(getErrorMessage(new Error('Invalid credentials')), 'Invalid credentials');
  });

  it('extracts message from Supabase-style plain error objects', () => {
    assert.equal(getErrorMessage({ message: 'Row-level security violation', code: '42501' }), 'Row-level security violation');
  });

  it('returns non-empty string errors directly', () => {
    assert.equal(getErrorMessage('Network timeout'), 'Network timeout');
  });

  it('falls back safely for null, undefined, or empty objects', () => {
    assert.equal(getErrorMessage(null), 'An unexpected error occurred');
    assert.equal(getErrorMessage(undefined, 'Custom fallback'), 'Custom fallback');
    assert.equal(getErrorMessage({}, 'Custom fallback'), 'Custom fallback');
  });
});
