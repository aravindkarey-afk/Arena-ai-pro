import { useEffect, useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Users, MessageSquare, Activity, Shield, Ban, CheckCircle, Loader2, ChevronRight, Settings } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api, type UserProfile } from '@/lib/api-client';
import { Link } from 'react-router';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'setup', label: 'Setup & Keys', icon: Settings },
];

export default function AdminPage() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ totalUsers: 0, totalConversations: 0, totalMessages: 0, modelUsage: {} as Record<string, number> });
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      api.admin.stats().catch(() => ({ totalUsers: 0, totalConversations: 0, totalMessages: 0, modelUsage: {} })),
      api.admin.users().catch(() => ({ users: [], total: 0, page: 1, limit: 20 })),
    ]).then(([s, u]) => { setStats(s); setUsers(u.users); }).finally(() => setLoading(false));
  }, [isAdmin]);

  const toggleBan = async (userId: string, isBanned: boolean) => {
    setActionLoading(userId);
    try {
      await api.admin.updateUser(userId, { is_banned: !isBanned });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_banned: !isBanned } : u));
    } catch { /* ignore */ }
    finally { setActionLoading(null); }
  };

  const promoteToAdmin = async (userId: string) => {
    setActionLoading(userId);
    try {
      await api.admin.updateUser(userId, { role: 'admin' });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: 'admin' } : u));
    } catch { /* ignore */ }
    finally { setActionLoading(null); }
  };

  if (!user) return <div className="min-h-screen bg-background flex items-center justify-center"><p className="text-[hsl(var(--text-muted))]">Please <a href="/login" className="text-primary hover:underline">sign in</a> to continue.</p></div>;
  if (!isAdmin) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="text-center"><Shield className="w-12 h-12 text-destructive mx-auto mb-4" /><h1 className="text-xl font-bold text-foreground mb-2">Access Denied</h1><p className="text-[hsl(var(--text-muted))]">Admin access required.</p></div></div>;

  return (
    <>
      <Helmet><title>Admin Dashboard — AI Arena Pro</title><meta name="description" content="AI Arena Pro admin panel. Manage users, monitor usage, and configure platform settings." /></Helmet>
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center"><Shield className="w-5 h-5 text-white" /></div>
            <div><h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1><p className="text-xs text-[hsl(var(--text-muted))]">Manage users, models, and platform settings</p></div>
          </div>
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Sidebar */}
            <nav className="sm:w-48 shrink-0">
              <div className="space-y-1">
                {ADMIN_TABS.map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ' + (activeTab === tab.id ? 'bg-primary/10 text-primary' : 'text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))]')}>
                    <tab.icon className="w-4 h-4" />{tab.label}
                  </button>
                ))}
                <Link to="/setup" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors">
                  <ChevronRight className="w-4 h-4" />Setup Page
                </Link>
              </div>
            </nav>
            {/* Content */}
            <div className="flex-1">
              {activeTab === 'overview' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    {[
                      { icon: Users, label: 'Total Users', value: stats.totalUsers, color: 'text-primary' },
                      { icon: MessageSquare, label: 'Conversations', value: stats.totalConversations, color: 'text-blue-400' },
                      { icon: Activity, label: 'Messages', value: stats.totalMessages, color: 'text-green-400' },
                    ].map((s, i) => (
                      <div key={i} className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-5">
                        <s.icon className={'w-5 h-5 mb-3 ' + s.color} />
                        <div className="text-2xl font-bold text-foreground">{loading ? '—' : s.value.toLocaleString()}</div>
                        <div className="text-xs text-[hsl(var(--text-muted))] mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-foreground mb-4">Model Usage</h3>
                    {Object.keys(stats.modelUsage).length === 0 ? (
                      <p className="text-sm text-[hsl(var(--text-faint))]">No usage data yet</p>
                    ) : (
                      <div className="space-y-3">
                        {Object.entries(stats.modelUsage).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([model, count]) => (
                          <div key={model} className="flex items-center gap-3">
                            <span className="text-xs text-[hsl(var(--text-muted))] w-40 truncate">{model}</span>
                            <div className="flex-1 h-2 rounded-full bg-[hsl(var(--surface-mid))]"><div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary" style={{ width: Math.min(100, (count / Math.max(...Object.values(stats.modelUsage))) * 100) + '%' }} /></div>
                            <span className="text-xs text-[hsl(var(--text-faint))] w-8 text-right">{count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              {activeTab === 'users' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-[hsl(var(--border-subtle))]"><h3 className="text-sm font-semibold text-foreground">All Users ({users.length})</h3></div>
                    {loading ? (
                      <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" /></div>
                    ) : (
                      <div className="divide-y divide-[hsl(var(--border-subtle))]">
                        {users.map(u => (
                          <div key={u.id} className="flex items-center gap-4 p-4">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold shrink-0">{(u.name ?? u.email ?? 'U')[0].toUpperCase()}</div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-foreground truncate">{u.name ?? 'Unknown'}</div>
                              <div className="text-xs text-[hsl(var(--text-faint))] truncate">{u.email}</div>
                            </div>
                            <span className={'text-xs px-2 py-0.5 rounded-full ' + (u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-[hsl(var(--surface-mid))] text-[hsl(var(--text-muted))]')}>{u.role}</span>
                            {u.is_banned && <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">Banned</span>}
                            <div className="flex items-center gap-2">
                              {u.role !== 'admin' && (
                                <button onClick={() => promoteToAdmin(u.id)} disabled={actionLoading === u.id} className="text-xs px-2 py-1 rounded-lg border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:text-primary hover:border-primary/30 transition-colors flex items-center gap-1">
                                  {actionLoading === u.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}Admin
                                </button>
                              )}
                              <button onClick={() => toggleBan(u.id, u.is_banned ?? false)} disabled={actionLoading === u.id} className={'text-xs px-2 py-1 rounded-lg border transition-colors flex items-center gap-1 ' + (u.is_banned ? 'border-green-500/30 text-green-400 hover:bg-green-500/10' : 'border-destructive/30 text-destructive hover:bg-destructive/10')}>
                                {actionLoading === u.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Ban className="w-3 h-3" />}{u.is_banned ? 'Unban' : 'Ban'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              {activeTab === 'setup' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-foreground mb-2">Platform Setup</h3>
                    <p className="text-xs text-[hsl(var(--text-muted))] mb-4">Configure API keys and credentials for all services.</p>
                    <Link to="/setup" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-semibold hover:opacity-90 transition-all">
                      <Settings className="w-4 h-4" />Open Setup Page
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}