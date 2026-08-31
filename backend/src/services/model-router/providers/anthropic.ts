import Anthropic from '@anthropic-ai/sdk';
import { ModelConfig, Message, ModelRouterError } from '../types.js';

export async function* streamAnthropic(config: ModelConfig, messages: Message[]): AsyncGenerator<string> {
  const client = new Anthropic({ apiKey: config.apiKey });

  // Anthropic requires system prompt as top-level param, not in messages array
  const systemMsg = messages.find((m) => m.role === 'system');
  const conversationMsgs = messages.filter((m) => m.role !== 'system');

  try {
    const stream = await client.messages.stream({
      model:      config.model,
      max_tokens: config.maxTokens ?? 4096,
      system:     systemMsg?.content,
      messages:   conversationMsgs as Anthropic.MessageParam[],
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield event.delta.text;
      }
    }
  } catch (err: any) {
    if (err?.status === 429) throw new ModelRouterError('Rate limited', 'anthropic', 'rate_limit', true, err);
    if (err?.status === 401) throw new ModelRouterError('Invalid API key', 'anthropic', 'auth', false, err);
    throw new ModelRouterError(err.message ?? 'Unknown error', 'anthropic', 'unknown', true, err);
  }
}
