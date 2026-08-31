import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp, makeTestEmail, cleanupTestUser, registerTestUser } from './helpers.js';
import { decryptKey } from '../lib/crypto.js';

let app:   FastifyInstance;
let token: string;
const email = makeTestEmail();

beforeAll(async () => {
  app = await buildApp();
  const { token: t } = await registerTestUser(app, email);
  token = t;
});

afterAll(async () => {
  await cleanupTestUser(email);
  await app.close();
});

describe('POST /model-configs', () => {
  it('creates a config and returns it without the raw apiKey', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/model-configs',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        name:     'Groq Fast',
        provider: 'groq',
        model:    'qwen/qwen3.8-27b',
        apiKey:   'sk-test-secret-key',
      },
    });
    expect(res.statusCode).toBe(201);

    const body = res.json<{ id: string; name: string; hasApiKey: boolean; apiKeyEnc?: string }>();
    expect(body.id).toBeTruthy();
    expect(body.name).toBe('Groq Fast');
    expect(body.hasApiKey).toBe(true);
    // Raw encrypted key must never be sent to client
    expect(body.apiKeyEnc).toBeUndefined();
    // Raw key must not appear anywhere in the response
    expect(JSON.stringify(body)).not.toContain('sk-test-secret-key');
  });

  it('creates a config without an apiKey (hasApiKey: false)', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/model-configs',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        name:     'Local Ollama',
        provider: 'ollama',
        model:    'llama3',
        baseUrl:  'http://localhost:11434',
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json<{ hasApiKey: boolean }>();
    expect(body.hasApiKey).toBe(false);
  });

  it('returns 400 for unknown provider', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/model-configs',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Bad', provider: 'unknown-llm', model: 'test' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 401 without auth', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/model-configs',
      payload: { name: 'x', provider: 'groq', model: 'y' },
    });
    expect(res.statusCode).toBe(401);
  });
});

describe('GET /model-configs', () => {
  it('lists configs for the authenticated user (no apiKeyEnc field)', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     '/model-configs',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);

    const list = res.json<{ apiKeyEnc?: string; hasApiKey: boolean }[]>();
    expect(Array.isArray(list)).toBe(true);
    // Every item must have hasApiKey and not expose apiKeyEnc
    for (const item of list) {
      expect(typeof item.hasApiKey).toBe('boolean');
      expect(item.apiKeyEnc).toBeUndefined();
    }
  });
});

describe('GET /model-configs/:id, PATCH, DELETE', () => {
  let configId: string;

  beforeAll(async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/model-configs',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        name:        'Test Config',
        provider:    'openai',
        model:       'gpt-4o',
        apiKey:      'sk-original-key',
        temperature: 0.5,
        maxTokens:   2048,
      },
    });
    configId = res.json<{ id: string }>().id;
  });

  it('GET /model-configs/:id returns sanitized config', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     `/model-configs/${configId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json<{ model: string; hasApiKey: boolean; apiKeyEnc?: string }>();
    expect(body.model).toBe('gpt-4o');
    expect(body.hasApiKey).toBe(true);
    expect(body.apiKeyEnc).toBeUndefined();
  });

  it('GET /model-configs/:id returns 404 for nonexistent id', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     '/model-configs/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it('PATCH /model-configs/:id updates model name', async () => {
    const res = await app.inject({
      method:  'PATCH',
      url:     `/model-configs/${configId}`,
      headers: { authorization: `Bearer ${token}` },
      payload: { model: 'gpt-4o-mini' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json<{ model: string }>().model).toBe('gpt-4o-mini');
  });

  it('PATCH /model-configs/:id updates apiKey (re-encrypts)', async () => {
    const res = await app.inject({
      method:  'PATCH',
      url:     `/model-configs/${configId}`,
      headers: { authorization: `Bearer ${token}` },
      payload: { apiKey: 'sk-new-key' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json<{ hasApiKey: boolean }>();
    expect(body.hasApiKey).toBe(true);
    // The new key must not appear in the response
    expect(JSON.stringify(body)).not.toContain('sk-new-key');
  });

  it('DELETE /model-configs/:id returns 204', async () => {
    const res = await app.inject({
      method:  'DELETE',
      url:     `/model-configs/${configId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(204);
  });

  it('GET after delete returns 404', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     `/model-configs/${configId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });
});
