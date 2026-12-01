import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { User, Lock, Bell, Palette, Save, Loader2, CheckCircle, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useNavigate } from 'react-router';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

export default function SettingsPage() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user?.profile?.name ?? '');
  const [bio, setBio] = useState(user?.profile?.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError(''); setSaved(false);
    try { await updateProfile({ name, bio }); setSaved(true); setTimeout(() => setSaved(false), 3000); }
    catch (err) { setError((err as Error).message); }
    finally { setSaving(false); }
  };

  const handleLogout = async () => { await logout(); navigate('/'); };

  if (!user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center"><p className="text-[hsl(var(--text-muted))] mb-4">Please sign in to access settings</p>
      <a href="/login" className="text-primary hover:underline">Sign in</a></div>
    </div>
  );

  return (
    <>
      <Helmet><title>Settings — AI Arena Pro</title><meta name="description" content="Manage your AI Arena Pro account settings, profile, security, and preferences." /></Helmet>
      <main className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8"><h1 className="text-3xl font-bold text-foreground">Settings</h1><p className="text-[hsl(var(--text-muted))] mt-1">Manage your account and preferences</p></div>
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Sidebar */}
            <nav className="sm:w-48 shrink-0">
              <div className="space-y-1">
                {TABS.map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ' + (activeTab === tab.id ? 'bg-primary/10 text-primary' : 'text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))]')}>
                    <tab.icon className="w-4 h-4" />{tab.label}
                  </button>
                ))}
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors mt-4">
                  <LogOut className="w-4 h-4" />Sign out
                </button>
              </div>
            </nav>
            {/* Content */}
            <div className="flex-1">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] rounded-2xl p-6">
                {activeTab === 'profile' && (
                  <div>
                    <h2 className="text-lg font-semibold text-foreground mb-6">Profile Information</h2>
                    {/* Avatar */}
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xl font-bold">{(user.profile?.name ?? user.email ?? 'U')[0].toUpperCase()}</div>
                      <div><div className="text-sm font-medium text-foreground">{user.profile?.name ?? 'User'}</div><div className="text-xs text-[hsl(var(--text-muted))]">{user.email}</div><div className="text-xs text-primary mt-0.5 capitalize">{user.role} account</div></div>
                    </div>
                    {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">{error}</div>}
                    {saved && <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm flex items-center gap-2"><CheckCircle className="w-4 h-4" />Profile saved!</div>}
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div><label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label><input value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} type="text" className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all" /></div>
                      <div><label className="block text-sm font-medium text-foreground mb-1.5">Email</label><input value={user.email} disabled type="email" className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] text-sm cursor-not-allowed" /></div>
                      <div><label className="block text-sm font-medium text-foreground mb-1.5">Bio</label><textarea value={bio} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBio(e.target.value)} rows={3} placeholder="Tell us about yourself..." className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none" /></div>
                      <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-all">
                        {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : <><Save className="w-4 h-4" />Save Changes</>}
                      </button>
                    </form>
                  </div>
                )}
                {activeTab === 'security' && (
                  <div>
                    <h2 className="text-lg font-semibold text-foreground mb-6">Security Settings</h2>
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))]">
                        <div className="text-sm font-medium text-foreground mb-1">Password</div>
                        <div className="text-xs text-[hsl(var(--text-muted))] mb-3">Change your account password</div>
                        <a href="/forgot-password" className="text-sm text-primary hover:underline">Reset password via email</a>
                      </div>
                      <div className="p-4 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))]">
                        <div className="text-sm font-medium text-foreground mb-1">Active Sessions</div>
                        <div className="text-xs text-[hsl(var(--text-muted))]">You are currently signed in on this device</div>
                      </div>
                    </div>
                  </div>
                )}
                {activeTab === 'notifications' && (
                  <div>
                    <h2 className="text-lg font-semibold text-foreground mb-6">Notification Preferences</h2>
                    <div className="space-y-4">
                      {['Email updates', 'New model announcements', 'Usage alerts', 'Newsletter'].map(item => (
                        <div key={item} className="flex items-center justify-between p-4 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))]">
                          <span className="text-sm text-foreground">{item}</span>
                          <button className="w-10 h-5 rounded-full bg-primary/30 relative transition-colors"><span className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-primary transition-transform" /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {activeTab === 'appearance' && (
                  <div>
                    <h2 className="text-lg font-semibold text-foreground mb-6">Appearance</h2>
                    <div className="p-4 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))]">
                      <div className="text-sm font-medium text-foreground mb-3">Theme</div>
                      <div className="flex gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border-2 border-primary text-sm text-foreground">Dark (Active)</button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}