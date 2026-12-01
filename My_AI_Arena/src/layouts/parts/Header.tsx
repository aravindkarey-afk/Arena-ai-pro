import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { Menu, X, Zap, LayoutDashboard, MessageSquare, BarChart3, Wrench, Settings, Shield, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface NavLink { label: string; href: string; icon?: LucideIcon; }

const NAV_LINKS: NavLink[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Chat', href: '/chat', icon: MessageSquare },
  { label: 'Compare', href: '/compare', icon: BarChart3 },
  { label: 'Tools', href: '/tools', icon: Wrench },
];

const MARKETING_LINKS: NavLink[] = [
  { label: 'Features', href: '#features' },
  { label: 'Models', href: '#models' },
  { label: 'Tools', href: '#tools' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const isAppPage = ['/dashboard', '/compare', '/tools', '/settings', '/admin', '/setup'].some(p => location.pathname.startsWith(p));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => { await logout(); setUserMenuOpen(false); };

  return (
    <header className={['fixed top-0 left-0 right-0 z-50 transition-all duration-300', scrolled || isAppPage ? 'bg-[hsl(var(--surface-darker)/0.95)] backdrop-blur-md border-b border-[hsl(var(--border-subtle))]' : 'bg-transparent'].join(' ')}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Zap className="w-4 h-4 text-white" /></div>
            <span className="font-bold text-lg text-foreground tracking-tight">AI <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Arena</span> Pro</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {(user ? NAV_LINKS : MARKETING_LINKS).map(link => (
              <Link key={link.href} to={link.href} className={['flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors', location.pathname === link.href ? 'text-foreground bg-[hsl(var(--surface-mid))]' : 'text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))]'].join(' ')}>
                {link.icon && <link.icon className="w-3.5 h-3.5" />}
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] hover:bg-[hsl(var(--surface-subtle))] transition-colors">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">{(user.profile?.name ?? user.email ?? 'U')[0].toUpperCase()}</div>
                  <span className="text-sm font-medium text-foreground hidden sm:block max-w-[100px] truncate">{user.profile?.name ?? user.email}</span>
                  <ChevronDown className={'w-3.5 h-3.5 text-[hsl(var(--text-muted))] transition-transform ' + (userMenuOpen ? 'rotate-180' : '')} />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] shadow-2xl z-50 overflow-hidden">
                      <div className="p-1">
                        <Link to="/settings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors"><Settings className="w-4 h-4" />Settings</Link>
                        {user.role === 'admin' && <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors"><Shield className="w-4 h-4" />Admin Panel</Link>}
                        <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors"><LogOut className="w-4 h-4" />Sign out</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block text-sm font-medium text-[hsl(var(--text-muted))] hover:text-foreground transition-colors">Sign in</Link>
                <Link to="/signup" className="text-sm font-semibold px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 transition-opacity">Get Started</Link>
              </>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors" aria-label="Toggle menu">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden border-t border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-darker)/0.98)] backdrop-blur-md">
            <div className="px-4 py-4 space-y-1">
              {(user ? NAV_LINKS : MARKETING_LINKS).map(link => (
                <Link key={link.href} to={link.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors">
                  {link.icon && <link.icon className="w-4 h-4" />}
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="pt-2 border-t border-[hsl(var(--border-subtle))] space-y-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors">Sign in</Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-secondary text-white text-center">Get Started</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}