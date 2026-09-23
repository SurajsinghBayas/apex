// Shared provider catalog — single source of truth for every place
// a model backend can be picked (Models page, Anchors drawer, New Session).
// Mirrors backend `Provider` union in
// backend/src/services/model-router/types.ts.

export type ProviderId =
  | 'anthropic'
  | 'openai'
  | 'openrouter'
  | 'ollama'
  | 'custom'
  | 'groq'
  | 'bedrock';

export interface ProviderMeta {
  id: ProviderId;
  label: string;
  color: string; // badge fg
  bg: string; // badge bg
  defaultModel: string;
  modelPlaceholder: string;
  keyPlaceholder: string;
  needsBaseUrl: boolean;
  baseUrlHint?: string;
  help: string;
}

export const PROVIDERS: Record<ProviderId, ProviderMeta> = {
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic',
    color: 'hsl(var(--indigo))',
    bg: 'hsl(var(--indigo) / 0.12)',
    defaultModel: 'claude-sonnet-4-20250514',
    modelPlaceholder: 'claude-sonnet-4-20250514',
    keyPlaceholder: 'sk-ant-…',
    needsBaseUrl: false,
    help: 'Direct Anthropic API. Key stays encrypted server-side.',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    color: 'hsl(var(--status-done))',
    bg: 'hsl(var(--status-done) / 0.12)',
    defaultModel: 'gpt-4o',
    modelPlaceholder: 'gpt-4o',
    keyPlaceholder: 'sk-…',
    needsBaseUrl: false,
    help: 'Direct OpenAI API.',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    color: 'hsl(var(--amber))',
    bg: 'hsl(var(--amber) / 0.12)',
    defaultModel: 'meta-llama/llama-3.3-70b:free',
    modelPlaceholder: 'anthropic/claude-3.5-sonnet',
    keyPlaceholder: 'sk-or-v1-…',
    needsBaseUrl: false,
    help: 'One key, many models. Format: owner/model.',
  },
  groq: {
    id: 'groq',
    label: 'Groq',
    color: 'hsl(var(--member))',
    bg: 'hsl(var(--member) / 0.12)',
    defaultModel: 'llama-3.3-70b-versatile',
    modelPlaceholder: 'llama-3.3-70b-versatile',
    keyPlaceholder: 'gsk_…',
    needsBaseUrl: false,
    help: 'Fast free-tier inference. Used by Legend by default.',
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama',
    color: 'hsl(var(--teal))',
    bg: 'hsl(var(--teal) / 0.12)',
    defaultModel: 'llama3.2',
    modelPlaceholder: 'llama3.2',
    keyPlaceholder: '(no key needed)',
    needsBaseUrl: true,
    baseUrlHint: 'http://localhost:11434',
    help: 'Local models. No key — set the Ollama host.',
  },
  bedrock: {
    id: 'bedrock',
    label: 'Bedrock',
    color: 'hsl(var(--captain))',
    bg: 'hsl(var(--captain) / 0.12)',
    defaultModel: 'anthropic.claude-sonnet-4-20250514-v1:0',
    modelPlaceholder: 'anthropic.claude-sonnet-4-20250514-v1:0',
    keyPlaceholder: 'ABSK… (Bedrock API key)',
    needsBaseUrl: false,
    baseUrlHint: 'https://bedrock-mantle.us-east-1.api.aws/v1',
    help: 'AWS Bedrock via bedrock-mantle endpoint. Key = ABSK… Bearer token. Optional baseUrl overrides BEDROCK_REGION.',
  },
  custom: {
    id: 'custom',
    label: 'Custom',
    color: 'hsl(var(--muted-foreground))',
    bg: 'hsl(var(--muted-foreground) / 0.1)',
    defaultModel: '',
    modelPlaceholder: 'model-name',
    keyPlaceholder: 'key (if required)',
    needsBaseUrl: true,
    baseUrlHint: 'https://your-endpoint/v1',
    help: 'Any OpenAI-compatible endpoint. baseUrl required.',
  },
};

export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];

export function providerMeta(id: string): ProviderMeta {
  return (PROVIDERS as Record<string, ProviderMeta>)[id] ?? PROVIDERS.custom;
}
