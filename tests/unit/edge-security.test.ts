import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCorsHeaders,
  isSafeStorageObjectPath,
  parseAllowedOrigins,
  resolveSafeRedirectOrigin,
} from '../../supabase/functions/_shared/security.ts';

describe('parseAllowedOrigins', () => {
  it('returns default VP Properties origins when unset or empty', () => {
    assert.deepEqual(parseAllowedOrigins(undefined), [
      'https://vpproperties.lk',
      'https://www.vpproperties.lk',
    ]);
    assert.deepEqual(parseAllowedOrigins('   '), [
      'https://vpproperties.lk',
      'https://www.vpproperties.lk',
    ]);
  });

  it('normalizes valid origins and ignores invalid entries', () => {
    assert.deepEqual(
      parseAllowedOrigins('https://VPProperties.lk/path, javascript:alert(1), http://localhost:8080'),
      ['https://vpproperties.lk', 'http://localhost:8080'],
    );
  });
});

describe('buildCorsHeaders', () => {
  const allowed = ['https://vpproperties.lk', 'https://www.vpproperties.lk'];

  it('echoes allowlisted origin and sets Vary: Origin', () => {
    const headers = buildCorsHeaders('https://www.vpproperties.lk', allowed);
    assert.equal(headers['Access-Control-Allow-Origin'], 'https://www.vpproperties.lk');
    assert.equal(headers['Vary'], 'Origin');
  });

  it('falls back to primary allowlisted origin for untrusted origins (never wildcard)', () => {
    const headers = buildCorsHeaders('https://evil.example', allowed);
    assert.equal(headers['Access-Control-Allow-Origin'], 'https://vpproperties.lk');
    assert.notEqual(headers['Access-Control-Allow-Origin'], '*');
  });
});

describe('resolveSafeRedirectOrigin', () => {
  const allowed = ['https://vpproperties.lk', 'http://localhost:8080'];

  it('accepts allowlisted origins', () => {
    assert.equal(resolveSafeRedirectOrigin('https://vpproperties.lk', allowed), 'https://vpproperties.lk');
    assert.equal(resolveSafeRedirectOrigin('http://localhost:8080/', allowed), 'http://localhost:8080');
  });

  it('defaults to primary allowlisted origin when omitted', () => {
    assert.equal(resolveSafeRedirectOrigin(undefined, allowed), 'https://vpproperties.lk');
  });

  it('rejects untrusted hosts, credential smuggling, and path/query injection', () => {
    assert.equal(resolveSafeRedirectOrigin('https://evil.example', allowed), null);
    assert.equal(resolveSafeRedirectOrigin('https://vpproperties.lk.evil.example', allowed), null);
    assert.equal(resolveSafeRedirectOrigin('https://user@vpproperties.lk', allowed), null);
    assert.equal(resolveSafeRedirectOrigin('https://vpproperties.lk/phish', allowed), null);
    assert.equal(resolveSafeRedirectOrigin('javascript:alert(1)', allowed), null);
  });
});

describe('isSafeStorageObjectPath', () => {
  it('accepts valid relative object paths', () => {
    assert.equal(isSafeStorageObjectPath('550e8400-e29b-41d4-a716-446655440000.jpg'), true);
    assert.equal(isSafeStorageObjectPath('submissions/photo_1.webp'), true);
  });

  it('rejects traversal, full URLs, backslashes, and leading slashes', () => {
    assert.equal(isSafeStorageObjectPath('../secret.jpg'), false);
    assert.equal(isSafeStorageObjectPath('/etc/passwd'), false);
    assert.equal(isSafeStorageObjectPath('https://evil.example/a.jpg'), false);
    assert.equal(isSafeStorageObjectPath('folder\\file.jpg'), false);
    assert.equal(isSafeStorageObjectPath(''), false);
  });
});
