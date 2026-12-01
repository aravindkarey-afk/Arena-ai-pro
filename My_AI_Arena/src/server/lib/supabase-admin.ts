import { createClient } from '@supabase/supabase-js';
import { getSecret } from '#airo/secrets';

let _client: ReturnType<typeof createClient> | null = null;

export function getSupabaseAdmin() {
  if (_client) return _client;
  const url = getSecret('SUPABASE_URL') as string;
  const key = getSecret('SUPABASE_SERVICE_ROLE_KEY') as string;
  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured in Settings → Secrets');
  }
  _client = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  return _client;
}

export function getSupabaseAnon() {
  const url = getSecret('SUPABASE_URL') as string;
  const key = getSecret('SUPABASE_ANON_KEY') as string;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be configured');
  return createClient(url, key);
}