import { useEffect, useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, ExternalLink, Loader2, Key, Database, Shield, Cpu, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api-client';

interface SecretStatus { key: string; label: string; category: string; url: string; configured: boolean; }

const CATEGORY_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  database: { label: 'Database (Supabase)', icon: Database, color: 'text-green-400' },
  oauth: { label: 'OAuth (Google)', icon: Shield, color: 'text-blue-400' },
  security: { label: 'Security', icon: Key, color: 'text-yellow-400' },
  ai: { label: 'AI Providers', icon: Cpu, color: 'text-purple-400' },
};

const SETUP_INSTRUCTIONS = [
  { step: 1, title: 'Create a Supabase project', desc: 'Go to supabase.com, create a new project, and copy your URL, anon key, and service role key from Project Settings → API.', url: 'https://supabase.com/dashboard' },
  { step: 2, title: 'Run the database migration', desc: 'In your Supabase SQL editor, run the migration SQL to create all required tables (profiles, conversations, messages, usage_logs).', url: '#migration' },
  { step: 3, title: 'Configure Google OAuth', desc: 'Create OAuth credentials in Google Cloud Console. Add your site URL as an authorized redirect URI. Enable Google provider in Supabase Auth settings.', url: 'https://console.cloud.google.com/apis/credentials' },
  { step: 4, title: 'Add AI provider API keys', desc: 'Get API keys from OpenAI, Anthropic, Google AI Studio, DeepSeek, Groq, and Mistral. Add them in Settings → Secrets.', url: 'https://platform.openai.com/api-keys' },
];

function buildMigrationSQL(): string {
  const NL = String.fromCharCode(10);
  const q = String.fromCharCode(39);
  const lines = [
    '-- AI Arena Pro Database Migration',
    '-- Run this in your Supabase SQL Editor',
    '',
    'create table if not exists profiles (',
    '  id uuid references auth.users on delete cascade primary key,',
    '  name text,',
    '  email text,',
    '  role text default ' + q + 'user' + q + ',',
    '  bio text,',
    '  avatar_url text,',
    '  is_banned boolean default false,',
    '  created_at timestamptz default now(),',
    '  updated_at timestamptz default now()',
    ');',
    '',
    'create table if not exists conversations (',
    '  id uuid default gen_random_uuid() primary key,',
    '  user_id uuid references profiles(id) on delete cascade,',
    '  title text not null default ' + q + 'New Chat' + q + ',',
    '  model text not null default ' + q + 'gpt-4o' + q + ',',
    '  message_count integer default 0,',
    '  created_at timestamptz default now(),',
    '  updated_at timestamptz default now()',
    ');',
    '',
    'create table if not exists messages (',
    '  id uuid default gen_random_uuid() primary key,',
    '  conversation_id uuid references conversations(id) on delete cascade,',
    '  user_id uuid references profiles(id) on delete cascade,',
    '  role text not null,',
    '  content text not null,',
    '  model text,',
    '  created_at timestamptz default now()',
    ');',
    '',
    'create table if not exists usage_logs (',
    '  id uuid default gen_random_uuid() primary key,',
    '  user_id uuid references profiles(id) on delete cascade,',
    '  model text not null,',
    '  tokens_used integer default 0,',
    '  created_at timestamptz default now()',
    ');',
    '',
    '-- Enable Row Level Security',
    'alter table profiles enable row level security;',
    'alter table conversations enable row level security;',
    'alter table messages enable row level security;',
    'alter table usage_logs enable row level security;',
    '',
    '-- RLS Policies',
    'create policy "Users can view own profile" on profiles for select using (auth.uid() = id);',
    'create policy "Users can update own profile" on profiles for update using (auth.uid() = id);',
    'create policy "Users can view own conversations" on conversations for select using (auth.uid() = user_id);',
    'create policy "Users can insert own conversations" on conversations for insert with check (auth.uid() = user_id);',
    'create policy "Users can delete own conversations" on conversations for delete using (auth.uid() = user_id);',
    'create policy "Users can view own messages" on messages for select using (auth.uid() = user_id);',
    'create policy "Users can insert own messages" on messages for insert with check (auth.uid() = user_id);',
    'create policy "Users can view own usage" on usage_logs for select using (auth.uid() = user_id);',
  ];
  return lines.join(NL);
}
const MIGRATION_SQL = buildMigrationSQL();

export default function SetupPage() {
  const [secrets, setSecrets] = useState<SecretStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showMigration, setShowMigration] = useState(false);

  const loadStatus = () => {
    setLoading(true);
    api.admin.setup().then(data => setSecrets(data.secrets)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { loadStatus(); }, []);

  const copyMigration = async () => { await navigator.clipboard.writeText(MIGRATION_SQL); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  const grouped = secrets.reduce((acc, s) => { (acc[s.category] = acc[s.category] ?? []).push(s); return acc; }, {} as Record<string, SecretStatus[]>);
  const configuredCount = secrets.filter(s => s.configured).length;
  const totalCount = secrets.length;

  return (
    <>
      <Helmet><title>Setup & Credentials — AI Arena Pro</title><meta name="description" content="Configure API keys and credentials for AI Arena Pro. Set up Supabase, Google OAuth, and AI providers." /></Helmet>
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Platform <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Setup</span></h1>
            <p className="text-[hsl(var(--text-muted))] mt-1">Configure all credentials and API keys for your AI Arena platform</p>
          </div>

          {/* Progress */}
          <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-foreground">Setup Progress</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-[hsl(var(--text-muted))]">{configuredCount}/{totalCount} configured</span>
                <button onClick={loadStatus} className="p-1.5 rounded-lg text-[hsl(var(--text-faint))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors"><RefreshCw className={'w-3.5 h-3.5 ' + (loading ? 'animate-spin' : '')} /></button>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-[hsl(var(--surface-mid))]">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500" style={{ width: totalCount > 0 ? (configuredCount / totalCount * 100) + '%' : '0%' }} />
            </div>
            {configuredCount === totalCount && totalCount > 0 && (
              <div className="flex items-center gap-2 mt-3 text-green-400 text-sm"><CheckCircle className="w-4 h-4" />All credentials configured! Your platform is ready.</div>
            )}
          </div>

          {/* Credentials by category */}
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : (
            <div className="space-y-6 mb-8">
              {Object.entries(grouped).map(([category, items]) => {
                const meta = CATEGORY_META[category] ?? { label: category, icon: Key, color: 'text-foreground' };
                return (
                  <motion.div key={category} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl overflow-hidden">
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-[hsl(var(--border-subtle))]">
                      <meta.icon className={'w-5 h-5 ' + meta.color} />
                      <span className="text-sm font-semibold text-foreground">{meta.label}</span>
                      <span className="ml-auto text-xs text-[hsl(var(--text-faint))]">{items.filter(i => i.configured).length}/{items.length}</span>
                    </div>
                    <div className="divide-y divide-[hsl(var(--border-subtle))]">
                      {items.map(item => (
                        <div key={item.key} className="flex items-center gap-4 px-6 py-4">
                          {item.configured ? <CheckCircle className="w-5 h-5 text-green-400 shrink-0" /> : <XCircle className="w-5 h-5 text-[hsl(var(--text-faint))] shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-foreground">{item.label}</div>
                            <div className="text-xs font-mono text-[hsl(var(--text-faint))] mt-0.5">{item.key}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={'text-xs px-2.5 py-1 rounded-full font-medium ' + (item.configured ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-[hsl(var(--surface-mid))] text-[hsl(var(--text-faint))] border border-[hsl(var(--border-subtle))]')}>
                              {item.configured ? 'Connected' : 'Not set'}
                            </span>
                            {item.url && (
                              <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                                Get key <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* How to add secrets */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-2xl p-6 mb-6">
            <h2 className="text-base font-semibold text-foreground mb-2">How to add API keys</h2>
            <p className="text-sm text-[hsl(var(--text-muted))] mb-4">All secrets are stored securely and never exposed to the browser. Add them in the Airo Builder settings.</p>
            <ol className="space-y-2 text-sm text-[hsl(var(--text-muted))]">
              <li className="flex gap-2"><span className="text-primary font-bold">1.</span>Click the <strong className="text-foreground">Settings</strong> icon in the Airo Builder sidebar</li>
              <li className="flex gap-2"><span className="text-primary font-bold">2.</span>Navigate to <strong className="text-foreground">Secrets</strong></li>
              <li className="flex gap-2"><span className="text-primary font-bold">3.</span>Add each key using the exact variable name shown above</li>
              <li className="flex gap-2"><span className="text-primary font-bold">4.</span>Click Refresh above to verify the connection status</li>
            </ol>
          </div>

          {/* Setup steps */}
          <div className="mb-6">
            <h2 className="text-base font-semibold text-foreground mb-4">Setup Guide</h2>
            <div className="space-y-3">
              {SETUP_INSTRUCTIONS.map(step => (
                <div key={step.step} className="flex gap-4 p-4 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))]">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">{step.step}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-foreground mb-1">{step.title}</div>
                    <div className="text-xs text-[hsl(var(--text-muted))] mb-2">{step.desc}</div>
                    {step.url !== '#migration' && <a href={step.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">Open <ExternalLink className="w-3 h-3" /></a>}
                    {step.url === '#migration' && <button onClick={() => setShowMigration(!showMigration)} className="text-xs text-primary hover:underline">{showMigration ? 'Hide' : 'Show'} migration SQL</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Migration SQL */}
          {showMigration && (
            <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[hsl(var(--border-subtle))]">
                <span className="text-sm font-semibold text-foreground">Database Migration SQL</span>
                <button onClick={copyMigration} className="text-xs text-primary hover:underline">{copied ? 'Copied!' : 'Copy SQL'}</button>
              </div>
              <pre className="p-6 text-xs text-[hsl(var(--text-muted))] overflow-x-auto leading-relaxed">{MIGRATION_SQL}</pre>
            </div>
          )}
        </div>
      </main>
    </>
  );
}