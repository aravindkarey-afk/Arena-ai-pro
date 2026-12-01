import { useRef } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  MessageSquare, GitCompare, Wrench, History, Smartphone, Layers,
  ArrowRight, ChevronRight, Sparkles, Code2, Image, Globe, Search, FileText
} from 'lucide-react';
import ChatMockup from '@/components/ChatMockup';
import { home } from 'virtual:content';

/* ─── Animation helpers ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: 'easeOut' as const },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.4, delay, ease: 'easeOut' as const },
  }),
};

/* ─── Static data (non-editable: icons, colors) ─── */
const models = [
  { name: 'GPT-4o', provider: 'OpenAI', badge: 'Flagship', color: 'from-green-500 to-emerald-600' },
  { name: 'Claude 3.5', provider: 'Anthropic', badge: 'Reasoning', color: 'from-orange-500 to-amber-600' },
  { name: 'Gemini 1.5', provider: 'Google', badge: 'Multimodal', color: 'from-blue-500 to-cyan-600' },
  { name: 'Llama 3.1', provider: 'Meta', badge: 'Open Source', color: 'from-purple-500 to-violet-600' },
  { name: 'Mistral', provider: 'Mistral AI', badge: 'Fast', color: 'from-rose-500 to-pink-600' },
  { name: 'Grok 2', provider: 'xAI', badge: 'Real-time', color: 'from-slate-400 to-zinc-500' },
  { name: 'Command R+', provider: 'Cohere', badge: 'RAG', color: 'from-teal-500 to-cyan-600' },
  { name: 'Perplexity', provider: 'Perplexity', badge: 'Search', color: 'from-indigo-500 to-blue-600' },
];

const toolIcons = [FileText, Image, Code2, Globe, Search];
const toolColors = [
  'from-primary to-secondary',
  'from-pink-500 to-rose-600',
  'from-green-500 to-emerald-600',
  'from-blue-500 to-cyan-600',
  'from-amber-500 to-orange-600',
];

const smallCardIcons = [Layers, Wrench, History, Smartphone];
const smallCardAccents = ['text-primary', 'text-secondary', 'text-primary', 'text-secondary'];

/* ─── Mini preview components ─── */
function ChatPreview() {
  return (
    <div className="mt-4 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] p-3 space-y-2">
      <div className="flex justify-end">
        <div className="bg-gradient-to-r from-primary to-secondary text-white text-[10px] px-2.5 py-1.5 rounded-lg max-w-[70%]">
          Explain quantum entanglement simply
        </div>
      </div>
      <div className="flex gap-2">
        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-primary to-secondary shrink-0 mt-0.5" />
        <div className="bg-[hsl(var(--surface-subtle))] text-[hsl(var(--text-muted))] text-[10px] px-2.5 py-1.5 rounded-lg leading-relaxed">
          Quantum entanglement is when two particles become linked — measuring one instantly affects the other, no matter the distance...
        </div>
      </div>
    </div>
  );
}

function ComparePreview() {
  return (
    <div className="mt-4 rounded-lg border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] p-3">
      <div className="grid grid-cols-2 gap-2">
        {[{ model: 'GPT-4o', color: 'text-green-400' }, { model: 'Claude', color: 'text-orange-400' }].map((m) => (
          <div key={m.model} className="bg-[hsl(var(--surface-subtle))] rounded-md p-2">
            <div className={['text-[9px] font-mono font-semibold mb-1', m.color].join(' ')}>{m.model}</div>
            <div className="space-y-1">
              {[70, 90, 55].map((w, i) => (
                <div key={i} className="h-1.5 rounded-full bg-[hsl(var(--border-subtle))]">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${w}%` }} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Page ─── */
export default function HomePage() {
  const marqueeRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <Helmet>
        <title>My AI Arena — The Ultimate AI Chat & Model Comparison Platform</title>
        <meta name="description" content="Chat with GPT-4o, Claude, Gemini, and 10+ AI models. Compare responses side by side. Access AI tools for text, images, code, and research. Start free." />
        <meta property="og:title" content="My AI Arena — The Ultimate AI Platform" />
        <meta property="og:description" content="Chat, compare, and build with the world's best AI models in one premium platform." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <main className="bg-background text-foreground overflow-x-hidden">

        {/* ── HERO ── */}
        <section className="relative min-h-screen flex items-center pt-16">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <motion.div
              className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
              style={{ background: 'hsl(var(--primary))' }}
              animate={{ scale: [1, 1.15, 1], x: [0, 20, 0], y: [0, -15, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' as const }}
            />
            <motion.div
              className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl"
              style={{ background: 'hsl(var(--secondary))' }}
              animate={{ scale: [1, 1.2, 1], x: [0, -25, 0], y: [0, 20, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' as const, delay: 2 }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <motion.div
                variants={fadeIn}
                initial="hidden"
                animate="visible"
                custom={0.1}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs text-[hsl(var(--text-muted))] font-medium">{home.hero.badge}</span>
              </motion.div>

              <motion.h1
                className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6"
                initial="hidden"
                animate="visible"
              >
                <motion.span variants={fadeUp} custom={0.15} className="block text-foreground">{home.hero.headline1}</motion.span>
                <motion.span
                  variants={fadeUp}
                  custom={0.25}
                  className="block bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent"
                >
                  {home.hero.headline2}
                </motion.span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.35}
                className="text-lg text-[hsl(var(--text-muted))] leading-relaxed mb-8 max-w-lg"
              >
                {home.hero.subheadline}
              </motion.p>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.45}
                className="flex flex-wrap gap-3"
              >
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg"
                  style={{ boxShadow: '0 0 24px hsl(var(--primary) / 0.35)' }}
                >
                  {home.hero.ctaPrimary}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/compare"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[hsl(var(--border-subtle))] text-foreground font-semibold text-sm hover:bg-[hsl(var(--surface-mid))] transition-colors"
                >
                  {home.hero.ctaSecondary}
                  <ChevronRight className="w-4 h-4 text-[hsl(var(--text-muted))]" />
                </Link>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' as const }}
            >
              <ChatMockup />
            </motion.div>
          </div>
        </section>

        {/* ── MODEL STRIP ── */}
        <section className="border-y border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-darker))] py-6 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 mb-4">
            <p className="text-xs text-[hsl(var(--text-faint))] uppercase tracking-widest text-center">{home.modelStrip.label}</p>
          </div>
          <div className="relative">
            <motion.div
              ref={marqueeRef}
              className="flex gap-4 w-max"
              animate={{ x: [0, -50 * models.length] }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' as const }}
            >
              {[...models, ...models].map((model, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] shrink-0"
                >
                  <div className={['w-6 h-6 rounded-md bg-gradient-to-br', model.color, 'flex items-center justify-center'].join(' ')}>
                    <span className="text-[8px] font-bold text-white">{model.name[0]}</span>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground font-mono">{model.name}</div>
                    <div className="text-[10px] text-[hsl(var(--text-faint))]">{model.provider}</div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium">
                    {model.badge}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── BENTO FEATURES ── */}
        <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={0}
            className="mb-12"
          >
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">{home.features.eyebrow}</p>
            <h2 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight">{home.features.headline}</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.05}
              className="md:col-span-2 rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-6 relative overflow-hidden group hover:border-primary/40 transition-colors duration-300"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ background: 'radial-gradient(ellipse at 30% 50%, hsl(var(--primary) / 0.06), transparent 70%)' }} />
              <MessageSquare className="w-8 h-8 text-primary mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">{home.features.chatCard.title}</h3>
              <p className="text-sm text-[hsl(var(--text-muted))] leading-relaxed max-w-sm">{home.features.chatCard.desc}</p>
              <ChatPreview />
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.1}
              className="rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-6 relative overflow-hidden group hover:border-secondary/40 transition-colors duration-300"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ background: 'radial-gradient(ellipse at 70% 30%, hsl(var(--secondary) / 0.06), transparent 70%)' }} />
              <GitCompare className="w-8 h-8 text-secondary mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">{home.features.compareCard.title}</h3>
              <p className="text-sm text-[hsl(var(--text-muted))] leading-relaxed">{home.features.compareCard.desc}</p>
              <ComparePreview />
            </motion.div>

            {home.features.smallCards.map((card, i) => (
              <motion.div
                key={card.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={0.15 + i * 0.05}
                className="rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-5 group hover:border-[hsl(var(--border-faint))] transition-colors duration-300"
              >
                {(() => {
                  const Icon = smallCardIcons[i];
                  return <Icon className={['w-6 h-6 mb-3', smallCardAccents[i]].join(' ')} />;
                })()}
                <h3 className="text-base font-bold text-foreground mb-1">{card.title}</h3>
                <p className="text-xs text-[hsl(var(--text-muted))] leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── AI TOOLS ── */}
        <section id="tools" className="py-20 bg-[hsl(var(--surface-darker))] border-y border-[hsl(var(--border-subtle))]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0}
              className="mb-12"
            >
              <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-3">{home.tools.eyebrow}</p>
              <h2 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight">
                {home.tools.headline1}<br />{home.tools.headline2}
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {home.tools.items.map((tool, i) => {
                const Icon = toolIcons[i];
                return (
                  <motion.div
                    key={tool.id}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    custom={i * 0.07}
                    className="group rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-5 cursor-pointer hover:border-[hsl(var(--border-faint))] transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className={['w-10 h-10 rounded-xl bg-gradient-to-br', toolColors[i], 'flex items-center justify-center mb-4'].join(' ')}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-sm font-bold text-foreground mb-1">{tool.label}</h3>
                    <p className="text-xs text-[hsl(var(--text-muted))] leading-relaxed">{tool.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── STATS ── */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {home.stats.map((stat, i) => (
              <motion.div
                key={stat.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.1}
                className="rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-8 text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 pointer-events-none opacity-5"
                  style={{ background: 'radial-gradient(ellipse at 50% 0%, hsl(var(--primary)), transparent 70%)' }} />
                <div className="text-5xl font-black bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-[hsl(var(--text-muted))] font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-24 bg-[hsl(var(--surface-darker))] border-t border-[hsl(var(--border-subtle))]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-3xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] p-12 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-15 blur-3xl pointer-events-none"
                style={{ background: 'hsl(var(--primary))' }} />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ background: 'hsl(var(--secondary))' }} />

              <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="max-w-xl">
                  <h2 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight mb-4">
                    {home.cta.headline1}<br />
                    <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{home.cta.headline2}</span>
                  </h2>
                  <p className="text-[hsl(var(--text-muted))] text-lg leading-relaxed">{home.cta.subtext}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-bold text-base hover:opacity-90 transition-opacity"
                    style={{ boxShadow: '0 0 32px hsl(var(--primary) / 0.4)' }}
                  >
                    {home.cta.ctaPrimary}
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/models"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-[hsl(var(--border-subtle))] text-foreground font-bold text-base hover:bg-[hsl(var(--surface-mid))] transition-colors"
                  >
                    {home.cta.ctaSecondary}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
