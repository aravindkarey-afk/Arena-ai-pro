import { useState, useRef, useCallback } from 'react';
import { useParams } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Send, Loader2, Copy, Check, Code2, FileText, Globe, Search, Zap, Sparkles } from 'lucide-react';
import { AI_MODELS } from '@/lib/chat-store';

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  systemPrompt: string;
  placeholder: string;
  defaultModel: string;
}

const TOOLS: Tool[] = [
  { id: 'text', name: 'Text Generator', description: 'Generate any type of text content', icon: Zap, color: 'from-yellow-500 to-orange-500', systemPrompt: 'You are an expert text generator. Create high-quality, engaging content based on the user prompt.', placeholder: 'Describe what text you want to generate...', defaultModel: 'gpt-4o' },
  { id: 'code', name: 'Code Assistant', description: 'Write, debug and explain code', icon: Code2, color: 'from-green-500 to-emerald-500', systemPrompt: 'You are an expert software engineer. Help with code writing, debugging, and explanation. Always provide clean, well-commented code.', placeholder: 'Describe what code you need or paste code to debug...', defaultModel: 'claude-3-5-sonnet-20241022' },
  { id: 'writing', name: 'Writing Assistant', description: 'Craft professional content', icon: FileText, color: 'from-blue-500 to-cyan-500', systemPrompt: 'You are a professional writing assistant. Help craft compelling, clear, and engaging written content.', placeholder: 'What would you like to write? Describe the topic, tone, and audience...', defaultModel: 'gpt-4o' },
  { id: 'translate', name: 'AI Translation', description: 'Translate text to any language', icon: Globe, color: 'from-purple-500 to-violet-500', systemPrompt: 'You are an expert translator. Provide accurate, natural-sounding translations while preserving the original meaning and tone.', placeholder: 'Enter text to translate and specify the target language...', defaultModel: 'gpt-4o' },
  { id: 'summarize', name: 'AI Summarizer', description: 'Summarize long content instantly', icon: Sparkles, color: 'from-pink-500 to-rose-500', systemPrompt: 'You are an expert at summarizing content. Create concise, accurate summaries that capture the key points.', placeholder: 'Paste the text you want to summarize...', defaultModel: 'claude-3-5-haiku-20241022' },
  { id: 'research', name: 'Research Assistant', description: 'Deep research and analysis', icon: Search, color: 'from-indigo-500 to-blue-500', systemPrompt: 'You are a thorough research assistant. Provide comprehensive, well-structured research with key insights and analysis.', placeholder: 'What topic would you like to research?', defaultModel: 'gpt-4o' },
];

function ToolRunner({ tool }: { tool: Tool }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedModel, setSelectedModel] = useState(tool.defaultModel);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async () => {
    if (!input.trim() || loading) return;
    setLoading(true); setOutput('');
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: tool.systemPrompt }, { role: 'user', content: input }], model: selectedModel }),
        signal: controller.signal,
      });
      if (!res.ok) { const e = await res.json() as { error: string }; setOutput('Error: ' + e.error); return; }
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value, { stream: true }).split(String.fromCharCode(10))) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;
          try { const p = JSON.parse(data) as { content?: string }; if (p.content) setOutput(prev => prev + p.content); } catch { /* skip */ }
        }
      }
    } catch (err) { if ((err as Error).name !== 'AbortError') setOutput('Error: ' + String(err)); }
    finally { setLoading(false); abortRef.current = null; }
  }, [input, loading, selectedModel, tool.systemPrompt]);

  const copy = async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-foreground">Input</label>
          <select value={selectedModel} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedModel(e.target.value)} className="text-xs px-2 py-1 rounded-lg bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-foreground focus:outline-none">
            {AI_MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <textarea value={input} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setInput(e.target.value)} placeholder={tool.placeholder} rows={10} className="w-full px-4 py-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] text-foreground placeholder:text-[hsl(var(--text-faint))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none" />
        <button onClick={run} disabled={!input.trim() || loading} className="mt-3 w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 transition-all flex items-center justify-center gap-2">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Generating...</> : <><Send className="w-4 h-4" />Generate</>}
        </button>
      </div>
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-foreground">Output</label>
          {output && <button onClick={copy} className="flex items-center gap-1.5 text-xs text-[hsl(var(--text-muted))] hover:text-foreground transition-colors">{copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}{copied ? 'Copied!' : 'Copy'}</button>}
        </div>
        <div className="min-h-[280px] px-4 py-3 rounded-xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {loading && !output ? (
            <div className="space-y-2 pt-2">{[70, 90, 60, 80, 50].map((w, i) => <div key={i} className="h-3 rounded bg-[hsl(var(--surface-mid))] animate-pulse" style={{ width: w + '%' }} />)}</div>
          ) : output ? output : <span className="text-[hsl(var(--text-faint))]">Your generated content will appear here...</span>}
          {loading && output && <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 animate-pulse align-middle" />}
        </div>
      </div>
    </div>
  );
}

export default function ToolsPage() {
  const { toolId } = useParams<{ toolId?: string }>();
  const activeTool = TOOLS.find(t => t.id === toolId) ?? TOOLS[0];

  return (
    <>
      <Helmet><title>{activeTool.name} — AI Arena Pro</title><meta name="description" content="AI-powered tools: text generator, code assistant, writing helper, translator, summarizer and research assistant." /></Helmet>
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">AI <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Tools</span></h1>
            <p className="text-[hsl(var(--text-muted))] mt-1">Powerful AI-powered tools for every task</p>
          </div>
          <div className="flex flex-wrap gap-2 mb-8">
            {TOOLS.map(tool => (
              <a key={tool.id} href={'/tools/' + tool.id} className={'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ' + (tool.id === activeTool.id ? 'bg-gradient-to-r from-primary to-secondary text-white' : 'bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))] text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))]')}>
                <tool.icon className="w-4 h-4" />
                {tool.name}
              </a>
            ))}
          </div>
          <motion.div key={activeTool.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-4 mb-6 p-5 rounded-2xl bg-[hsl(var(--surface-dark))] border border-[hsl(var(--border-subtle))]">
              <div className={'w-12 h-12 rounded-xl bg-gradient-to-br ' + activeTool.color + ' flex items-center justify-center shrink-0'}><activeTool.icon className="w-6 h-6 text-white" /></div>
              <div><h2 className="text-lg font-bold text-foreground">{activeTool.name}</h2><p className="text-sm text-[hsl(var(--text-muted))]">{activeTool.description}</p></div>
            </div>
            <ToolRunner tool={activeTool} />
          </motion.div>
        </div>
      </main>
    </>
  );
}