'use client';

import { authHeaders, saveSession, type ApexUser } from './auth';

const BASE = () =>
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function apiBase(): string {
  return BASE();
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    const msg =
      typeof err?.error === 'string'
        ? err.error
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    async register(body: { email: string; password: string; name?: string }) {
      const data = await apiFetch<{ token: string; user: ApexUser }>(
        '/auth/register',
        { method: 'POST', body: JSON.stringify(body) }
      );
      saveSession(data.token, data.user);
      return data;
    },
    async login(body: { email: string; password: string }) {
      const data = await apiFetch<{ token: string; user: ApexUser }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify(body) }
      );
      saveSession(data.token, data.user);
      return data;
    },
  },
  projects: {
    list: () =>
      apiFetch<{ id: string; name: string }[]>('/projects'),
    create: (body: { name: string; description?: string }) =>
      apiFetch<{ id: string; name: string }>('/projects', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    async ensureDefault(): Promise<{ id: string; name: string }> {
      const all = await api.projects.list().catch(() => []);
      if (all.length > 0) return all[0];
      return api.projects.create({
        name: 'My Classroom',
        description: 'Auto-created homeroom. The Teacher seats students here.',
      });
    },
  },
  sessions: {
    start: (body: { projectId: string; userInput: string }) =>
      apiFetch<{ sessionId: string }>('/session/start', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    get: (id: string) =>
      apiFetch<{
        id: string;
        status: string;
        userInput: string;
        clarification?: string | null;
        mergedOutput?: string | null;
        mergeStrategy?: string | null;
      }>(`/session/${id}`),
    details: (id: string) =>
      apiFetch<{
        session: {
          id: string;
          status: string;
          userInput: string;
          clarification?: string | null;
          mergedOutput?: string | null;
          mergeStrategy?: string | null;
        };
        desks: {
          taskId: string;
          title: string;
          status: string;
          output: string | null;
          anchorId: string | null;
          anchorName: string | null;
          anchorRole: string | null;
          model: string | null;
          provider: string | null;
        }[];
      }>(`/session/${id}/details`),
  },
};
