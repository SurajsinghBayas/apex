'use client';

import { useCallback, useEffect, useState } from 'react';
import { PROVIDERS, type ProviderId } from '@/lib/providers';

export interface ModelConfigEntry {
  id: string;
  name: string;
  provider: ProviderId;
  modelString: string;
  baseUrl?: string;
  temperature: number;
  maxTokens: number;
  status: 'ok' | 'error' | 'unknown';
}

const STORAGE_KEY = 'apex:model-configs:v1';

const SEEDS: ModelConfigEntry[] = [
  {
    id: 'mc-anthropic',
    name: 'Claude Sonnet 4',
    provider: 'anthropic',
    modelString: 'claude-sonnet-4-20250514',
    temperature: 0.7,
    maxTokens: 8192,
    status: 'unknown',
  },
  {
    id: 'mc-openai',
    name: 'GPT-4o',
    provider: 'openai',
    modelString: 'gpt-4o',
    temperature: 0.7,
    maxTokens: 16384,
    status: 'unknown',
  },
  {
    id: 'mc-bedrock',
    name: 'Bedrock Sonnet (mantle)',
    provider: 'bedrock',
    modelString: PROVIDERS.bedrock.defaultModel,
    baseUrl: PROVIDERS.bedrock.baseUrlHint,
    temperature: 0.7,
    maxTokens: 8192,
    status: 'unknown',
  },
  {
    id: 'mc-groq',
    name: 'Groq Fast',
    provider: 'groq',
    modelString: PROVIDERS.groq.defaultModel,
    temperature: 0.7,
    maxTokens: 4096,
    status: 'unknown',
  },
];

function load(): ModelConfigEntry[] {
  if (typeof window === 'undefined') return SEEDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEEDS;
    const parsed = JSON.parse(raw) as ModelConfigEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEEDS;
    return parsed.filter((c) => c && c.id && c.provider && c.modelString);
  } catch {
    return SEEDS;
  }
}

export function useModelConfigs() {
  const [configs, setConfigs] = useState<ModelConfigEntry[]>(SEEDS);

  useEffect(() => {
    setConfigs(load());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    } catch {
      // quota / private mode — non-fatal
    }
  }, [configs]);

  const addConfig = useCallback(
    (cfg: Omit<ModelConfigEntry, 'id' | 'status'>) => {
      const entry: ModelConfigEntry = {
        ...cfg,
        id: `mc-${Date.now().toString(36)}`,
        status: 'unknown',
      };
      setConfigs((prev) => [...prev, entry]);
      return entry;
    },
    []
  );

  const deleteConfig = useCallback((id: string) => {
    setConfigs((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { configs, addConfig, deleteConfig, setConfigs };
}
