import { useState, useRef } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { Send, ThumbsUp, RotateCcw, Plus, X, Loader2, Trophy, Clock } from 'lucide-react';
import { AI_MODELS } from '@/lib/chat-store';

interface ModelResult {
  model: string;
  content: string;
  latencyMs: number;
  error?: string;
  loading: boolean;
  voted?: boolean;
}

const DEFAULT_MODELS = ['gpt-4o', 'claude-3-5-sonnet-20241022'];

export default function ComparePage() {
  const [selectedModels, setSelectedModels] = useState<string[]>(DEFAULT_MODELS);
  const [prompt, setPrompt] = useState('');
  const [results, setResults] = useState<ModelResult[]>([]);
  const [running, setRunning] = useState(false);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [history, setHistory] = useState<Array<{ prompt: string; results: ModelResult[] }>>([]);
  const abortRef = useRef<AbortController | null>(null);

  const addModel = (id: string) => {
    if (selectedModels.includes(id) || selectedModels.length >= 4) return;
    setSelectedModels(prev => [...prev, id]);
    setShowModelPicker(false);
  };

  const removeModel = (id: string) => {
    if (selectedModels.length <= 2) return;
    setSelectedModels(prev => prev.filter(m => m !== id));
  };

  const handleCompare = async () => {
    if (!prompt.trim() || running) return;
    setRunning(true);
    const initial: ModelResult[] = selectedModels.map(m => ({ model: m, content: '', latencyMs: 0, loading: true }));
    setResults(initial);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), models: selectedModels }),
        signal: controller.signal,
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      const finalResults: ModelResult[] = [...initial];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value, { stream: true }).split(String.fromCharCode(10))) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data) as ModelResult;
            const idx = finalResults.findIndex(r => r.model === parsed.model);
            if (idx >= 0) finalResults[idx] = { ...parsed, loading: false };
            setResults([...finalResults]);
          } catch { /* skip */ }
        }
      }
      setHistory(prev => [{ prompt: prompt.trim(), results: finalResults }, ...prev.slice(0, 9)]);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setResults(prev => prev.map(r => ({ ...r, loading: false, error: 'Request failed' })));
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const handleVote = (model: string) => {
    setVotes(prev => ({ ...prev, [model]: (prev[model] ?? 0) + 1 }));
    setResults(prev => prev.map(r => r.model === model ? { ...r, voted: true } : r));
  };

  const handleReset = () => { setResults([]); setPrompt(''); };

  const getModelInfo = (id: string) => AI_MODELS.find(m => m.id === id);

  return (
    <>
      <Helmet><title>Model Comparison — AI Arena Pro</title><meta name="description" content="Compare AI model responses side by side. Test GPT-4o, Claude, Gemini and more simultaneously." /></Helmet>
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Model <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Comparison</span></h1>
            <p className="text-[hsl(var(--text-muted))] mt-1">Compare responses from multiple AI models side by side</p>
            <p className="text-[hsl(var(--text-muted))] mt-1">Compare responses from multiple AI models side by side</p>
          </div>

          {/* Model selector bar */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            {selectedModels.map(id => {
              const m = getModelInfo(id);
              if (!m) return null;
              return (
                <div key={id} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))]">
                  <div className={'w-5 h-5 rounded-md bg-gradient-to-br ' + m.color + ' flex items-center justify-center'}><span className="text-[8px] font-bold text-white">{m.name[0]}</span></div>
                  <span className="text-sm font-medium text-foreground">{m.name}</span>
                  {selectedModels.length > 2 && (
                    <button onClick={() => removeModel(id)} className="text-[hsl(var(--text-faint))] hover:text-destructive transition-colors"><X className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              );
            })}
            {selectedModels.length < 4 && (
              <div className="relative">
                <button onClick={() => setShowModelPicker(!showModelPicker)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-[hsl(var(--border-faint))] text-[hsl(var(--text-muted))] hover:text-foreground hover:border-[hsl(var(--border-subtle))] text-sm transition-colors">
                  <Plus className="w-3.5 h-3.5" />Add model
                </button>
                {showModelPicker && (
                  <div className="absolute top-full left-0 mt-2 w-64 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] shadow-2xl z-50 p-2 max-h-72 overflow-y-auto">
                    {AI_MODELS.filter(m => !selectedModels.includes(m.id)).map(m => (
                      <button key={m.id} onClick={() => addModel(m.id)} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[hsl(var(--surface-mid))] text-left transition-colors">
                        <div className={'w-6 h-6 rounded-md bg-gradient-to-br ' + m.color + ' flex items-center justify-center shrink-0'}><span className="text-[8px] font-bold text-white">{m.name[0]}</span></div>
                        <div><div className="text-xs font-medium text-foreground">{m.name}</div><div className="text-[10px] text-[hsl(var(--text-faint))]">{m.provider}</div></div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Prompt input */}
          <div className="flex gap-3 mb-8">
            <textarea
              value={prompt}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPrompt(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleCompare(); } }}
              placeholder="Enter a prompt to compare across models... (Enter to send)"
              rows={3}
              className="flex-1 px-4 py-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none"
            />
            <div className="flex flex-col gap-2">
              <button onClick={handleCompare} disabled={!prompt.trim() || running} className="px-4 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 transition-all flex items-center gap-2">
                {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {running ? 'Running...' : 'Compare'}
              </button>
              {results.length > 0 && (
                <button onClick={handleReset} className="px-4 py-2 rounded-xl border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:text-foreground text-sm transition-colors flex items-center gap-2">
                  <RotateCcw className="w-3.5 h-3.5" />Reset
                </button>
              )}
            </div>
          </div>

          {/* Results grid */}
          {results.length > 0 && (
            <div className={'grid gap-4 mb-8 ' + (results.length === 2 ? 'grid-cols-1 md:grid-cols-2' : results.length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4')}>
              <AnimatePresence>
                {results.map((result, i) => {
                  const m = getModelInfo(result.model);
                  const voteCount = votes[result.model] ?? 0;
                  return (
                    <motion.div key={result.model} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className={'rounded-2xl border bg-[hsl(var(--surface-dark))] flex flex-col ' + (result.voted ? 'border-primary/50 ring-1 ring-primary/20' : 'border-[hsl(var(--border-subtle))]')}>
                      {/* Model header */}
                      <div className="flex items-center gap-3 p-4 border-b border-[hsl(var(--border-subtle))]">
                        <div className={'w-8 h-8 rounded-lg bg-gradient-to-br ' + (m?.color ?? 'from-primary to-secondary') + ' flex items-center justify-center shrink-0'}><span className="text-[10px] font-bold text-white">{m?.name[0] ?? '?'}</span></div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-foreground truncate">{m?.name ?? result.model}</div>
                          <div className="text-[10px] text-[hsl(var(--text-faint))]">{m?.provider}</div>
                        </div>
                        {!result.loading && result.latencyMs > 0 && (
                          <div className="flex items-center gap-1 text-[10px] text-[hsl(var(--text-faint))]"><Clock className="w-3 h-3" />{(result.latencyMs / 1000).toFixed(1)}s</div>
                        )}
                      </div>
                      {/* Content */}
                      <div className="flex-1 p-4 text-sm text-foreground leading-relaxed min-h-[200px]">
                        {result.loading ? (
                          <div className="space-y-2">
                            {[80, 60, 90, 50].map((w, j) => <div key={j} className={'h-3 rounded bg-[hsl(var(--surface-mid))] animate-pulse'} style={{ width: w + '%' }} />)}
                          </div>
                        ) : result.error ? (
                          <div className="text-destructive text-xs">{result.error}</div>
                        ) : (
                          <p className="whitespace-pre-wrap">{result.content}</p>
                        )}
                      </div>
                      {/* Vote */}
                      {!result.loading && !result.error && (
                        <div className="p-4 border-t border-[hsl(var(--border-subtle))] flex items-center justify-between">
                          <button onClick={() => handleVote(result.model)} disabled={result.voted} className={'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ' + (result.voted ? 'bg-primary/20 text-primary border border-primary/30' : 'border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:text-foreground hover:border-[hsl(var(--border-faint))]')}>
                            {result.voted ? <Trophy className="w-3.5 h-3.5" /> : <ThumbsUp className="w-3.5 h-3.5" />}
                            {result.voted ? 'Best answer!' : 'Vote best'}
                          </button>
                          {voteCount > 0 && <span className="text-xs text-[hsl(var(--text-faint))]">{voteCount} vote{voteCount !== 1 ? 's' : ''}</span>}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-foreground mb-4">Comparison History</h2>
              <div className="space-y-2">
                {history.map((item, i) => (
                  <button key={i} onClick={() => { setPrompt(item.prompt); setResults(item.results); }} className="w-full text-left p-4 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] hover:bg-[hsl(var(--surface-mid))] transition-colors">
                    <div className="text-sm text-foreground truncate">{item.prompt}</div>
                    <div className="text-xs text-[hsl(var(--text-faint))] mt-1">{item.results.map(r => getModelInfo(r.model)?.name ?? r.model).join(' vs ')}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}