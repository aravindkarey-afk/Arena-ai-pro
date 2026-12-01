import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';

const NL = String.fromCharCode(10);

const MODEL_PROVIDERS: Record<string, string> = {
  'gpt-4o': 'openai', 'gpt-4o-mini': 'openai', 'gpt-3.5-turbo': 'openai',
  'claude-3-5-sonnet-20241022': 'anthropic', 'claude-3-5-haiku-20241022': 'anthropic', 'claude-3-opus-20240229': 'anthropic',
  'gemini-2.0-flash-exp': 'google', 'gemini-1.5-pro': 'google', 'gemini-1.5-flash': 'google',
  'deepseek-chat': 'deepseek', 'deepseek-reasoner': 'deepseek',
  'llama-3.3-70b-versatile': 'groq', 'llama-3.1-8b-instant': 'groq', 'mixtral-8x7b-32768': 'groq',
  'mistral-large-latest': 'mistral', 'mistral-small-latest': 'mistral',
};
const SECRET_NAMES: Record<string, string> = {
  openai: 'OPENAI_API_KEY', anthropic: 'ANTHROPIC_API_KEY', google: 'GOOGLE_AI_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY', groq: 'GROQ_API_KEY', mistral: 'MISTRAL_API_KEY',
};
const BASE_URLS: Record<string, string> = {
  openai: 'https://api.openai.com/v1', deepseek: 'https://api.deepseek.com/v1',
  groq: 'https://api.groq.com/openai/v1', mistral: 'https://api.mistral.ai/v1',
};

async function callModel(model: string, prompt: string): Promise<{ model: string; content: string; latencyMs: number; error?: string }> {
  const provider = MODEL_PROVIDERS[model] ?? 'openai';
  const secretName = SECRET_NAMES[provider];
  const key = getSecret(secretName) as string | undefined;
  if (!key) return { model, content: '', latencyMs: 0, error: secretName + ' not configured' };
  const start = Date.now();
  try {
    if (provider === 'anthropic') {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: 1024, messages: [{ role: 'user', content: prompt }] }),
      });
      const d = await r.json() as { content?: Array<{ text: string }> };
      return { model, content: d.content?.[0]?.text ?? '', latencyMs: Date.now() - start };
    } else if (provider === 'google') {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + key;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }) });
      const d = await r.json() as { candidates?: Array<{ content: { parts: Array<{ text: string }> } }> };
      return { model, content: d.candidates?.[0]?.content?.parts?.[0]?.text ?? '', latencyMs: Date.now() - start };
    } else {
      const baseUrl = BASE_URLS[provider] ?? 'https://api.openai.com/v1';
      const r = await fetch(baseUrl + '/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 1024 }),
      });
      const d = await r.json() as { choices?: Array<{ message: { content: string } }> };
      return { model, content: d.choices?.[0]?.message?.content ?? '', latencyMs: Date.now() - start };
    }
  } catch (err) { return { model, content: '', latencyMs: Date.now() - start, error: String(err) }; }
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const { prompt, models } = req.body as { prompt: string; models: string[] };
  if (!prompt || !models?.length) { res.status(400).json({ error: 'prompt and models[] required' }); return; }
  if (models.length > 4) { res.status(400).json({ error: 'Max 4 models at once' }); return; }
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  const results = await Promise.all(models.map(m => callModel(m, prompt)));
  for (const result of results) {
    res.write('data: ' + JSON.stringify(result) + NL + NL);
  }
  res.write('data: [DONE]' + NL + NL);
  res.end();
}