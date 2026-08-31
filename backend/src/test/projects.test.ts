import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp, makeTestEmail, cleanupTestUser, registerTestUser } from './helpers.js';

let app:     FastifyInstance;
let token:   string;
const email  = makeTestEmail();

beforeAll(async () => {
  app   = await buildApp();
  const { token: t } = await registerTestUser(app, email);
  token = t;
});

afterAll(async () => {
  await cleanupTestUser(email);
  await app.close();
});

describe('GET /projects', () => {
  it('returns 401 without a token', async () => {
    const res = await app.inject({ method: 'GET', url: '/projects' });
    expect(res.statusCode).toBe(401);
  });

  it('returns an empty list for a new user', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([]);
  });
});

describe('POST /projects', () => {
  it('creates a project and returns it', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'My Test Project', description: 'Automated test project' },
    });
    expect(res.statusCode).toBe(201);

    const body = res.json<{ id: string; name: string; description: string; userId: string }>();
    expect(body.name).toBe('My Test Project');
    expect(body.description).toBe('Automated test project');
    expect(body.id).toBeTruthy();
    expect(body.userId).toBeTruthy();
  });

  it('creates a project with no description', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'No-desc project' },
    });
    expect(res.statusCode).toBe(201);
  });

  it('returns 400 for missing name', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
      payload: { description: 'No name here' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 when name is empty string', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: '' },
    });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /projects + PATCH /projects/:id + DELETE /projects/:id', () => {
  let projectId: string;

  beforeAll(async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'CRUD test project' },
    });
    projectId = res.json<{ id: string }>().id;
  });

  it('GET /projects lists the created project', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     '/projects',
      headers: { authorization: `Bearer ${token}` },
    });
    const list = res.json<{ id: string }[]>();
    expect(list.some((p) => p.id === projectId)).toBe(true);
  });

  it('GET /projects/:id returns the project', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     `/projects/${projectId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json<{ id: string }>().id).toBe(projectId);
  });

  it('GET /projects/:id returns 404 for a nonexistent id', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     '/projects/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it('GET /projects/:id returns 404 for another users project (ownership check)', async () => {
    // Register a second user and create a project
    const email2  = makeTestEmail();
    const { token: token2 } = await registerTestUser(app, email2);
    const r2 = await app.inject({
      method:  'POST',
      url:     '/projects',
      headers: { authorization: `Bearer ${token2}` },
      payload: { name: 'Other user project' },
    });
    const otherId = r2.json<{ id: string }>().id;

    // Original user should not see it
    const res = await app.inject({
      method:  'GET',
      url:     `/projects/${otherId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);

    // Cleanup second user
    await cleanupTestUser(email2);
  });

  it('PATCH /projects/:id updates name', async () => {
    const res = await app.inject({
      method:  'PATCH',
      url:     `/projects/${projectId}`,
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Updated Project Name' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json<{ name: string }>().name).toBe('Updated Project Name');
  });

  it('PATCH /projects/:id returns 404 for nonexistent id', async () => {
    const res = await app.inject({
      method:  'PATCH',
      url:     '/projects/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'ghost' },
    });
    expect(res.statusCode).toBe(404);
  });

  it('DELETE /projects/:id returns 204', async () => {
    const res = await app.inject({
      method:  'DELETE',
      url:     `/projects/${projectId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(204);
  });

  it('GET /projects/:id returns 404 after deletion', async () => {
    const res = await app.inject({
      method:  'GET',
      url:     `/projects/${projectId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it('DELETE /projects/:id returns 404 for nonexistent id', async () => {
    const res = await app.inject({
      method:  'DELETE',
      url:     '/projects/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });
});
