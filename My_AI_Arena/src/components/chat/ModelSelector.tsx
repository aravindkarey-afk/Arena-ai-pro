import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { AI_MODELS, useChatStore } from '@/lib/chat-store';

const PROVIDERS = ['All', 'OpenAI', 'Anthropic', 'Google', 'DeepSeek', 'Groq', 'Mistral AI'];

export default function ModelSelector() {
  const { selectedModel, setModel } = useChatStore();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const ref = useRef<HTMLDivElement>(null);

  const current = AI_MODELS.find(m => m.id === selectedModel) ?? AI_MODELS[0];
  const filtered = filter === 'All' ? AI_MODELS : AI_MODELS.filter(m => m.provider === filter);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] hover:bg-[hsl(var(--surface-subtle))] hover:border-[hsl(var(--border-faint))] transition-all text-sm font-medium text-foreground"
      >
        <div className={'w-4 h-4 rounded-md bg-gradient-to-br ' + current.color + ' flex items-center justify-center'}>
          <span className="text-[7px] font-bold text-white">{current.name[0]}</span>
        </div>
        <span className="max-w-[120px] truncate">{current.name}</span>
        <ChevronDown className={'w-3.5 h-3.5 text-[hsl(var(--text-muted))] transition-transform ' + (open ? 'rotate-180' : '')} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-80 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] shadow-2xl z-50 overflow-hidden">
          {/* Provider filter */}
          <div className="flex gap-1 p-2 border-b border-[hsl(var(--border-subtle))] overflow-x-auto">
            {PROVIDERS.map(p => (
              <button
                key={p}
                onClick={() => setFilter(p)}
                className={[
                  'px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                  filter === p
                    ? 'bg-primary text-white'
                    : 'text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))]',
                ].join(' ')}
              >
                {p}
              </button>
            ))}
          </div>
          {/* Model list */}
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.map(model => (
              <button
                key={model.id}
                onClick={() => { setModel(model.id); setOpen(false); }}
                className={[
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors',
                  model.id === selectedModel
                    ? 'bg-primary/10 text-foreground'
                    : 'text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--surface-mid))] hover:text-foreground',
                ].join(' ')}
              >
                <div className={'w-7 h-7 rounded-lg bg-gradient-to-br ' + model.color + ' flex items-center justify-center shrink-0'}>
                  <span className="text-[9px] font-bold text-white">{model.name[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold truncate">{model.name}</span>
                    {model.badge && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium shrink-0">{model.badge}</span>
                    )}
                  </div>
                  <div className="text-[10px] text-[hsl(var(--text-faint))] truncate">{model.provider} · {model.description}</div>
                </div>
                {model.id === selectedModel && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
