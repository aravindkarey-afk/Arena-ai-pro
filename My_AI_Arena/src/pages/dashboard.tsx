import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { MessageSquare, Zap, BarChart3, Settings, Code2, FileText, Globe, Search, ArrowRight, Loader2, Cpu, Users, Activity, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api, type Conversation } from '@/lib/api-client';
import { AI_MODELS } from '@/lib/chat-store';
import { dashboard } from 'virtual:content';

const QUICK_ACTIONS = [
  { icon: MessageSquare, label: 'New Chat', href: '/chat', gradient: 'from-primary to-secondary', desc: 'Start a conversation' },
  { icon: BarChart3, label: 'Compare Models', href: '/compare', gradient: 'from-blue-500 to-cyan-500', desc: 'Side-by-side comparison' },
  { icon: Code2, label: 'Code Assistant', href: '/tools/code', gradient: 'from-green-500 to-emerald-500', desc: 'AI-powered coding' },
  { icon: FileText, label: 'Writing Assistant', href: '/tools/writing', gradient: 'from-orange-500 to-amber-500', desc: 'Craft perfect content' },
  { icon: Globe, label: 'Translation', href: '/tools/translate', gradient: 'from-purple-500 to-violet-500', desc: 'Translate anything' },
  { icon: Search, label: 'Research', href: '/tools/research', gradient: 'from-rose-500 to-pink-500', desc: 'Deep AI research' },
];

const AI_TOOLS = [
  { icon: Zap, label: 'Text Generator', href: '/tools/text', color: 'text-yellow-400' },
  { icon: Code2, label: 'Code Assistant', href: '/tools/code', color: 'text-green-400' },
  { icon: FileText, label: 'Writing Helper', href: '/tools/writing', color: 'text-blue-400' },
  { icon: Globe, label: 'Translator', href: '/tools/translate', color: 'text-purple-400' },
  { icon: Search, label: 'Summarizer', href: '/tools/summarize', color: 'text-orange-400' },
  { icon: Sparkles, label: 'Research AI', href: '/tools/research', color: 'text-pink-400' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [stats, setStats] = useState({ conversations: 0, messages: 0, modelUsage: {} as Record<string, number> });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    Promise.all([
      api.conversations.list().catch(() => []),
      api.stats.user().catch(() => ({ conversations: 0, messages: 0, modelUsage: {} })),
    ]).then(([convs, s]) => {
      setConversations(convs.slice(0, 5));
      setStats(s);
    }).finally(() => setLoading(false));
  }, [user]);

  const topModels = Object.entries(stats.modelUsage).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const firstName = user?.profile?.name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'there';

  return (
    <>
      <Helmet><title>Dashboard — AI Arena Pro</title><meta name="description" content="Your AI Arena Pro dashboard. Access chat, model comparison, AI tools, and usage statistics." /></Helmet>
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">{dashboard.hero.greeting}, <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{firstName}!</span></h1>
            <p className="text-[hsl(var(--text-muted))] mt-1">{dashboard.hero.subtitle}</p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: MessageSquare, label: dashboard.stats.totalChats, value: stats.conversations, color: 'text-primary' },
              { icon: Activity, label: dashboard.stats.messages, value: stats.messages, color: 'text-blue-400' },
              { icon: Cpu, label: dashboard.stats.modelsUsed, value: Object.keys(stats.modelUsage).length, color: 'text-green-400' },
              { icon: Users, label: dashboard.stats.activeModels, value: AI_MODELS.length, color: 'text-orange-400' },
            ].map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className={'w-5 h-5 ' + stat.color} />
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[hsl(var(--text-faint))]" />}
                </div>
                <div className="text-2xl font-bold text-foreground">{loading ? '—' : stat.value}</div>
                <div className="text-xs text-[hsl(var(--text-muted))] mt-0.5">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <div className="lg:col-span-2">
              <h2 className="text-base font-semibold text-foreground mb-4">{dashboard.sections.quickActions}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {QUICK_ACTIONS.map((action, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
                    <Link to={action.href} className="flex items-center gap-4 p-4 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--border-faint))] hover:bg-[hsl(var(--surface-mid))] transition-all group">
                      <div className={'w-10 h-10 rounded-xl bg-gradient-to-br ' + action.gradient + ' flex items-center justify-center shrink-0'}>
                        <action.icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-foreground">{action.label}</div>
                        <div className="text-xs text-[hsl(var(--text-muted))]">{action.desc}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[hsl(var(--text-faint))] group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* AI Tools */}
              <h2 className="text-base font-semibold text-foreground mb-4">{dashboard.sections.aiTools}</h2>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {AI_TOOLS.map((tool, i) => (
                  <Link key={i} to={tool.href} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--border-faint))] hover:bg-[hsl(var(--surface-mid))] transition-all text-center">
                    <tool.icon className={'w-5 h-5 ' + tool.color} />
                    <span className="text-[10px] text-[hsl(var(--text-muted))] leading-tight">{tool.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-6">
              {/* Recent Conversations */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-foreground">{dashboard.sections.recentChats}</h2>
                  <Link to="/chat" className="text-xs text-primary hover:underline">View all</Link>
                </div>
                <div className="space-y-2">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-14 rounded-xl bg-[hsl(var(--surface-mid))] animate-pulse" />
                    ))
                  ) : conversations.length === 0 ? (
                    <div className="text-center py-8 text-[hsl(var(--text-faint))] text-sm">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No conversations yet
                    </div>
                  ) : (
                    conversations.map(conv => (
                      <Link key={conv.id} to={'/chat?id=' + conv.id} className="flex items-center gap-3 p-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] hover:bg-[hsl(var(--surface-mid))] transition-colors">
                        <MessageSquare className="w-4 h-4 text-primary shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-foreground truncate">{conv.title}</div>
                          <div className="text-[10px] text-[hsl(var(--text-faint))]">{conv.model}</div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Popular Models */}
              <div>
                <h2 className="text-base font-semibold text-foreground mb-4">{dashboard.sections.popularModels}</h2>
                <div className="space-y-2">
                  {topModels.length === 0 ? (
                    AI_MODELS.slice(0, 4).map(m => (
                      <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))]">
                        <div className={'w-7 h-7 rounded-lg bg-gradient-to-br ' + m.color + ' flex items-center justify-center shrink-0'}><span className="text-[9px] font-bold text-white">{m.name[0]}</span></div>
                        <div className="flex-1 min-w-0"><div className="text-xs font-medium text-foreground truncate">{m.name}</div><div className="text-[10px] text-[hsl(var(--text-faint))]">{m.provider}</div></div>
                      </div>
                    ))
                  ) : (
                    topModels.map(([modelId, count]) => {
                      const m = AI_MODELS.find(x => x.id === modelId);
                      if (!m) return null;
                      return (
                        <div key={modelId} className="flex items-center gap-3 p-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))]">
                          <div className={'w-7 h-7 rounded-lg bg-gradient-to-br ' + m.color + ' flex items-center justify-center shrink-0'}><span className="text-[9px] font-bold text-white">{m.name[0]}</span></div>
                          <div className="flex-1 min-w-0"><div className="text-xs font-medium text-foreground truncate">{m.name}</div><div className="text-[10px] text-[hsl(var(--text-faint))]">{count} uses</div></div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Settings shortcut */}
              <Link to="/settings" className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 hover:border-primary/40 transition-colors">
                <Settings className="w-5 h-5 text-primary" />
                <div>
                  <div className="text-sm font-medium text-foreground">Account Settings</div>
                  <div className="text-xs text-[hsl(var(--text-muted))]">Profile, preferences & API keys</div>
                </div>
                <ArrowRight className="w-4 h-4 text-primary ml-auto" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}