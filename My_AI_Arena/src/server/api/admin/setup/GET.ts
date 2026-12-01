import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';

const REQUIRED_SECRETS = [
  { key: 'SUPABASE_URL', label: 'Supabase URL', category: 'database', url: 'https://supabase.com/dashboard' },
  { key: 'SUPABASE_ANON_KEY', label: 'Supabase Anon Key', category: 'database', url: 'https://supabase.com/dashboard' },
  { key: 'SUPABASE_SERVICE_ROLE_KEY', label: 'Supabase Service Role Key', category: 'database', url: 'https://supabase.com/dashboard' },
  { key: 'GOOGLE_CLIENT_ID', label: 'Google OAuth Client ID', category: 'oauth', url: 'https://console.cloud.google.com/apis/credentials' },
  { key: 'GOOGLE_CLIENT_SECRET', label: 'Google OAuth Client Secret', category: 'oauth', url: 'https://console.cloud.google.com/apis/credentials' },
  { key: 'JWT_SECRET', label: 'JWT Secret', category: 'security', url: '' },
  { key: 'OPENAI_API_KEY', label: 'OpenAI API Key', category: 'ai', url: 'https://platform.openai.com/api-keys' },
  { key: 'ANTHROPIC_API_KEY', label: 'Anthropic API Key', category: 'ai', url: 'https://console.anthropic.com/settings/keys' },
  { key: 'GOOGLE_AI_API_KEY', label: 'Google AI (Gemini) Key', category: 'ai', url: 'https://aistudio.google.com/app/apikey' },
  { key: 'DEEPSEEK_API_KEY', label: 'DeepSeek API Key', category: 'ai', url: 'https://platform.deepseek.com/api_keys' },
  { key: 'GROQ_API_KEY', label: 'Groq API Key', category: 'ai', url: 'https://console.groq.com/keys' },
  { key: 'MISTRAL_API_KEY', label: 'Mistral API Key', category: 'ai', url: 'https://console.mistral.ai/api-keys' },
];

export default function handler(_req: Request, res: Response): void {
  const status = REQUIRED_SECRETS.map(s => ({
    ...s,
    configured: !!(getSecret(s.key) as string | undefined),
  }));
  res.json({ secrets: status, configuredCount: status.filter(s => s.configured).length, totalCount: status.length });
}