import { Link } from 'react-router';
import { Zap, Github, Twitter } from 'lucide-react';

const FOOTER_LINKS = {
  Platform: [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'AI Chat', href: '/chat' },
    { label: 'Compare Models', href: '/compare' },
    { label: 'AI Tools', href: '/tools' },
  ],
  Account: [
    { label: 'Sign Up', href: '/signup' },
    { label: 'Sign In', href: '/login' },
    { label: 'Settings', href: '/settings' },
    { label: 'Admin', href: '/admin' },
  ],
  Resources: [
    { label: 'Setup Guide', href: '/setup' },
    { label: 'OpenAI', href: 'https://platform.openai.com', external: true },
    { label: 'Anthropic', href: 'https://console.anthropic.com', external: true },
    { label: 'Google AI', href: 'https://aistudio.google.com', external: true },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-darker))]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center"><Zap className="w-4 h-4 text-white" /></div>
              <span className="font-bold text-foreground">AI Arena Pro</span>
            </Link>
            <p className="text-sm text-[hsl(var(--text-muted))] leading-relaxed">The ultimate AI platform. Chat with GPT-4o, Claude, Gemini and more.</p>
            <div className="flex items-center gap-3 mt-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[hsl(var(--text-faint))] hover:text-foreground transition-colors"><Github className="w-4 h-4" /></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-[hsl(var(--text-faint))] hover:text-foreground transition-colors"><Twitter className="w-4 h-4" /></a>
            </div>
          </div>
          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-sm font-semibold text-foreground mb-4">{section}</h3>
              <ul className="space-y-2">
                {links.map(link => (
                  <li key={link.href}>
                    {'external' in link && link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-[hsl(var(--text-muted))] hover:text-foreground transition-colors">{link.label}</a>
                    ) : (
                      <Link to={link.href} className="text-sm text-[hsl(var(--text-muted))] hover:text-foreground transition-colors">{link.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-[hsl(var(--border-subtle))] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[hsl(var(--text-faint))]">© {new Date().getFullYear()} AI Arena Pro. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/setup" className="text-xs text-[hsl(var(--text-faint))] hover:text-foreground transition-colors">Setup</Link>
            <Link to="/admin" className="text-xs text-[hsl(var(--text-faint))] hover:text-foreground transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}