import 'dotenv/config';
import { describe, it, expect, beforeAll } from 'vitest';
import { encryptKey, decryptKey } from '../lib/crypto.js';

beforeAll(() => {
  // ENCRYPTION_KEY loaded from .env via dotenv/config above
  if (!process.env.ENCRYPTION_KEY) throw new Error('ENCRYPTION_KEY must be set for crypto tests');
});

describe('encryptKey / decryptKey', () => {
  it('roundtrips a plain API key', () => {
    const original  = 'sk-test-abc123XYZ';
    const encrypted = encryptKey(original);
    expect(decryptKey(encrypted)).toBe(original);
  });

  it('roundtrips an empty string', () => {
    const encrypted = encryptKey('');
    expect(decryptKey(encrypted)).toBe('');
  });

  it('roundtrips a long key', () => {
    const long      = 'a'.repeat(4096);
    const encrypted = encryptKey(long);
    expect(decryptKey(encrypted)).toBe(long);
  });

  it('produces different ciphertext for the same plaintext (random IV)', () => {
    const plaintext = 'same-key-every-time';
    const enc1      = encryptKey(plaintext);
    const enc2      = encryptKey(plaintext);
    expect(enc1).not.toBe(enc2);
    // Both still decrypt correctly
    expect(decryptKey(enc1)).toBe(plaintext);
    expect(decryptKey(enc2)).toBe(plaintext);
  });

  it('ciphertext format is iv_hex:enc_hex', () => {
    const encrypted = encryptKey('test');
    const parts     = encrypted.split(':');
    expect(parts).toHaveLength(2);
    expect(parts[0]).toMatch(/^[0-9a-f]{32}$/); // 16 bytes = 32 hex chars
    expect(parts[1]).toMatch(/^[0-9a-f]+$/);
  });

  it('decryptKey throws on malformed ciphertext (no colon)', () => {
    expect(() => decryptKey('notvalidciphertext')).toThrow('Invalid ciphertext format');
  });

  it('decryptKey throws on empty string', () => {
    expect(() => decryptKey('')).toThrow('Invalid ciphertext format');
  });
});
