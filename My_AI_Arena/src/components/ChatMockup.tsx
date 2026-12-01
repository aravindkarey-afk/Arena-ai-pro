import { useEffect, useState } from 'react';
import { Copy, RotateCcw, ChevronDown } from 'lucide-react';

const messages = [
  { role: 'user', content: 'Compare GPT-4o and Claude 3.5 Sonnet for code generation tasks.' },
  { role: 'assistant', model: 'GPT-4o', content: 'GPT-4o excels at code generation with strong reasoning, broad language support, and excellent context handling up to 128k tokens. It performs particularly well on complex algorithmic tasks.' },
];

const typingText = "Claude 3.5 Sonnet offers superior code quality with fewer bugs, better documentation, and more nuanced understanding of edge cases...";

export default function ChatMockup() {
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    const cursorInterval = setInterval(() => setShowCursor(c => !c), 530);
    return () => clearInterval(cursorInterval);
  }, []);

  useEffect(() => {
    const startDelay = setTimeout(() => {
      setIsTyping(true);
      let i = 0;
      const typeInterval = setInterval(() => {
        if (i < typingText.length) {
          setTypedText(typingText.slice(0, i + 1));
          i++;
        } else {
          clearInterval(typeInterval);
          setIsTyping(false);
          setTimeout(() => {
            setTypedText('');
            setIsTyping(true);
            i = 0;
            const retypeInterval = setInterval(() => {
              if (i < typingText.length) {
                setTypedText(typingText.slice(0, i + 1));
                i++;
              } else {
                clearInterval(retypeInterval);
                setIsTyping(false);
              }
            }, 28);
          }, 3000);
        }
      }, 28);
      return () => clearInterval(typeInterval);
    }, 1200);
    return () => clearTimeout(startDelay);
  }, []);

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Glow effect */}
      <div
        className="absolute -inset-4 rounded-2xl opacity-20 blur-2xl pointer-events-none"
        style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))' }}
      />
      {/* Card */}
      <div className="relative rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] overflow-hidden shadow-2xl">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))]">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[hsl(var(--surface-subtle))] border border-[hsl(var(--border-subtle))] cursor-pointer">
            <span className="text-xs font-mono text-[hsl(var(--text-muted))]">GPT-4o</span>
            <ChevronDown className="w-3 h-3 text-[hsl(var(--text-muted))]" />
          </div>
          <div className="text-xs text-[hsl(var(--text-faint))]">New Chat</div>
        </div>

        {/* Messages */}
        <div className="p-4 space-y-4 min-h-[280px]">
          {messages.map((msg, i) => (
            <div key={i} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              {msg.role === 'assistant' && (
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mr-2 mt-0.5 shrink-0">
                  <span className="text-[8px] font-bold text-white">AI</span>
                </div>
              )}
              <div className={[
                'max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed',
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-primary to-secondary text-white'
                  : 'bg-[hsl(var(--surface-mid))] text-[hsl(var(--text-muted))] border border-[hsl(var(--border-subtle))]'
              ].join(' ')}>
                {msg.role === 'assistant' && (
                  <div className="text-[10px] font-semibold text-primary mb-1 font-mono">{msg.model}</div>
                )}
                {msg.content}
              </div>
            </div>
          ))}

          {/* Typing response */}
          <div className="flex justify-start">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center mr-2 mt-0.5 shrink-0">
              <span className="text-[8px] font-bold text-white">AI</span>
            </div>
            <div className="max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed bg-[hsl(var(--surface-mid))] text-[hsl(var(--text-muted))] border border-[hsl(var(--border-subtle))]">
              <div className="text-[10px] font-semibold text-secondary mb-1 font-mono">Claude 3.5</div>
              {typedText || (
                <span className="text-[hsl(var(--text-faint))]">Thinking</span>
              )}
              {(isTyping || !typedText) && (
                <span className={['inline-block w-0.5 h-3 ml-0.5 bg-secondary align-middle transition-opacity', showCursor ? 'opacity-100' : 'opacity-0'].join(' ')} />
              )}
            </div>
          </div>
        </div>

        {/* Input bar */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))]">
            <span className="flex-1 text-xs text-[hsl(var(--text-faint))]">Ask anything...</span>
            <div className="flex items-center gap-1.5">
              <button className="p-1 rounded text-[hsl(var(--text-faint))] hover:text-foreground transition-colors" aria-label="Copy">
                <Copy className="w-3 h-3" />
              </button>
              <button className="p-1 rounded text-[hsl(var(--text-faint))] hover:text-foreground transition-colors" aria-label="Regenerate">
                <RotateCcw className="w-3 h-3" />
              </button>
              <button className="px-2.5 py-1 rounded-md bg-gradient-to-r from-primary to-secondary text-white text-xs font-semibold">
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
