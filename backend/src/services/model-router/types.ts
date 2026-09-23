export type Provider = 'openai' | 'anthropic' | 'openrouter' | 'ollama' | 'custom' | 'bedrock' | 'groq';

export interface ModelConfig {
  provider:     Provider;
  model:        string;
  apiKey?:      string;
  baseUrl?:     string;
  temperature?: number;
  maxTokens?:   number;
}

export interface Message {
  role:    'system' | 'user' | 'assistant';
  content: string;
}

export class ModelRouterError extends Error {
  constructor(
    message: string,
    public provider: Provider,
    public code: 'rate_limit' | 'auth' | 'context_overflow' | 'model_unavailable' | 'unknown',
    public retryable: boolean,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'ModelRouterError';
  }
}
