import OpenAI from 'openai';
import { ModelConfig, Message, ModelRouterError } from '../types.js';

// Amazon Bedrock via the bedrock-mantle endpoint (OpenAI-compatible).
// Docs: https://docs.aws.amazon.com/bedrock/latest/userguide/inference-chat-completions-mantle.html
// Base URL format: https://bedrock-mantle.{region}.api.aws/v1
// Auth: Amazon Bedrock API key (ABSK...) as Bearer token — works with the OpenAI SDK
// by only changing baseURL + apiKey. Same pattern as openrouter.ts / custom.ts.
function resolveBaseUrl(config: ModelConfig): string {
  // Explicit override wins (e.g. per-config region or VPC endpoint)
  if (config.baseUrl?.trim()) {
    return config.baseUrl.trim().replace(/\/$/, '');
  }
  const region = process.env.BEDROCK_REGION?.trim() || 'us-east-1';
  return `https://bedrock-mantle.${region}.api.aws/v1`;
}

function resolveApiKey(config: ModelConfig): string | undefined {
  return config.apiKey?.trim() || process.env.BEDROCK_API_KEY?.trim() || undefined;
}

export async function* streamBedrock(config: ModelConfig, messages: Message[]): AsyncGenerator<string> {
  const apiKey = resolveApiKey(config);
  if (!apiKey) {
    throw new ModelRouterError(
      'Bedrock API key missing. Set apiKey on the model config or BEDROCK_API_KEY in .env',
      'bedrock',
      'auth',
      false
    );
  }

  const client = new OpenAI({
    baseURL: resolveBaseUrl(config),
    apiKey,
  });

  try {
    const stream = await client.chat.completions.create({
      model:       config.model,
      messages,
      stream:      true,
      temperature: config.temperature ?? 0.7,
      max_tokens:  config.maxTokens ?? 4096,
    });

    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content;
      if (token) yield token;
    }
  } catch (err: any) {
    if (err?.status === 429) throw new ModelRouterError('Bedrock rate limited', 'bedrock', 'rate_limit', true, err);
    if (err?.status === 401 || err?.status === 403) throw new ModelRouterError('Invalid Bedrock API key or missing bedrock-mantle permission', 'bedrock', 'auth', false, err);
    if (err?.status === 404) throw new ModelRouterError(`Bedrock model unavailable: ${config.model}`, 'bedrock', 'model_unavailable', false, err);
    throw new ModelRouterError(err.message ?? 'Unknown Bedrock error', 'bedrock', 'unknown', true, err);
  }
}
