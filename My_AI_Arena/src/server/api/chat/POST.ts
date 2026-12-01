import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  model: string;
}

const NL = String.fromCharCode(10);

const MODEL_PROVIDERS: Record<string, string> = {
  'gpt-4o': 'openai',
  'gpt-4o-mini': 'openai',
  'gpt-4-turbo': 'openai',
  'gpt-3.5-turbo': 'openai',
  'claude-3-5-sonnet-20241022': 'anthropic',
  'claude-3-5-haiku-20241022': 'anthropic',
  'claude-3-opus-20240229': 'anthropic',
  'gemini-1.5-pro': 'google',
  'gemini-1.5-flash': 'google',
  'gemini-2.0-flash-exp': 'google',
  'deepseek-chat': 'deepseek',
  'deepseek-reasoner': 'deepseek',
  'llama-3.3-70b-versatile': 'groq',
  'llama-3.1-8b-instant': 'groq',
  'mixtral-8x7b-32768': 'groq',
  'mistral-large-latest': 'mistral',
  'mistral-small-latest': 'mistral',
  'open-mistral-nemo': 'mistral',
};

const PROVIDER_BASE_URLS: Record<string, string> = {
  deepseek: 'https://api.deepseek.com/v1',
  groq: 'https://api.groq.com/openai/v1',
  mistral: 'https://api.mistral.ai/v1',
};

const SECRET_NAMES: Record<string, string> = {
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  google: 'GOOGLE_AI_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  groq: 'GROQ_API_KEY',
  mistral: 'MISTRAL_API_KEY',
};

function getProvider(model: string): string {
  return MODEL_PROVIDERS[model] ?? 'openai';
}

function sseChunk(content: string): string {
  return 'data: ' + JSON.stringify({ content }) + NL + NL;
}

function sseDone(): string {
  return 'data: [DONE]' + NL + NL;
}

function setSSEHeaders(res: Response): void {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
}

async function streamOpenAICompatible(
  messages: ChatMessage[],
  model: string,
  apiKey: string,
  baseUrl: string,
  res: Response
): Promise<void> {
  const response = await fetch(baseUrl + '/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: true }),
  });
  if (!response.ok) {
    const err = await response.text();
    res.status(response.status).json({ error: 'API error: ' + err });
    return;
  }
  setSSEHeaders(res);
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value, { stream: true }).split(NL)) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') { res.write(sseDone()); continue; }
      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) res.write(sseChunk(content));
      } catch { /* skip */ }
    }
  }
  res.end();
}

async function streamAnthropic(
  messages: ChatMessage[],
  model: string,
  apiKey: string,
  res: Response
): Promise<void> {
  const systemMsg = messages.find(m => m.role === 'system')?.content;
  const userMessages = messages.filter(m => m.role !== 'system');
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model, max_tokens: 4096, stream: true,
      ...(systemMsg ? { system: systemMsg } : {}),
      messages: userMessages,
    }),
  });
  if (!response.ok) {
    const err = await response.text();
    res.status(response.status).json({ error: 'Anthropic error: ' + err });
    return;
  }
  setSSEHeaders(res);
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value, { stream: true }).split(NL)) {
      if (!line.startsWith('data: ')) continue;
      try {
        const parsed = JSON.parse(line.slice(6).trim());
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          res.write(sseChunk(parsed.delta.text));
        } else if (parsed.type === 'message_stop') {
          res.write(sseDone());
        }
      } catch { /* skip */ }
    }
  }
  res.end();
}

async function streamGoogle(
  messages: ChatMessage[],
  model: string,
  apiKey: string,
  res: Response
): Promise<void> {
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model +
    ':streamGenerateContent?alt=sse&key=' + apiKey;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents }),
  });
  if (!response.ok) {
    const err = await response.text();
    res.status(response.status).json({ error: 'Google error: ' + err });
    return;
  }
  setSSEHeaders(res);
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    for (const line of decoder.decode(value, { stream: true }).split(NL)) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') { res.write(sseDone()); continue; }
      try {
        const parsed = JSON.parse(data);
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) res.write(sseChunk(text));
      } catch { /* skip */ }
    }
  }
  res.write(sseDone());
  res.end();
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const { messages, model } = req.body as ChatRequest;
  if (!messages?.length || !model) {
    res.status(400).json({ error: 'messages and model are required' });
    return;
  }
  const provider = getProvider(model);
  const secretName = SECRET_NAMES[provider];
  if (!secretName) {
    res.status(400).json({ error: 'Unknown model provider for: ' + model });
    return;
  }
  const key = getSecret(secretName) as string | undefined;
  if (!key) {
    res.status(503).json({ error: secretName + ' not configured. Add it in Settings → Secrets.' });
    return;
  }
  try {
    if (provider === 'anthropic') {
      await streamAnthropic(messages, model, key, res);
    } else if (provider === 'google') {
      await streamGoogle(messages, model, key, res);
    } else {
      const baseUrl = provider === 'openai' ? 'https://api.openai.com/v1' : PROVIDER_BASE_URLS[provider];
      await streamOpenAICompatible(messages, model, key, baseUrl, res);
    }
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Server error: ' + String(err) });
    }
  }
}
