import { useState } from 'react';
import { Copy, Check, RotateCcw, AlertCircle } from 'lucide-react';
import { AI_MODELS, type Message } from '@/lib/chat-store';

interface Props {
  message: Message;
  isStreaming?: boolean;
  onRegenerate?: () => void;
  isLast?: boolean;
}

export default function ChatMessage({ message, isStreaming, onRegenerate, isLast }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const model = message.model ? AI_MODELS.find(m => m.id === message.model) : null;

  if (message.role === 'user') {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[75%] group">
          <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </div>
          <div className="flex justify-end mt-1">
            <button
              onClick={copy}
              className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[10px] text-[hsl(var(--text-faint))] hover:text-[hsl(var(--text-muted))] transition-all"
              aria-label="Copy message"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-6 group">
      {/* Avatar */}
      <div className={'w-7 h-7 rounded-full bg-gradient-to-br ' + (model?.color ?? 'from-primary to-secondary') + ' flex items-center justify-center shrink-0 mt-0.5'}>
        <span className="text-[9px] font-bold text-white">{model ? model.name[0] : 'AI'}</span>
      </div>

      <div className="flex-1 min-w-0">
        {/* Model name */}
        {model && (
          <div className="text-[11px] font-semibold text-[hsl(var(--text-muted))] mb-1.5 font-mono">{model.name}</div>
        )}

        {/* Content */}
        {message.error ? (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message.content || 'An error occurred. Please try again.'}</span>
          </div>
        ) : (
          <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
            {message.content}
            {isStreaming && (
              <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 animate-pulse align-middle" />
            )}
          </div>
        )}

        {/* Actions */}
        {!isStreaming && (
          <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={copy}
              className="flex items-center gap-1 text-[10px] text-[hsl(var(--text-faint))] hover:text-[hsl(var(--text-muted))] transition-colors"
              aria-label="Copy response"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {isLast && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 text-[10px] text-[hsl(var(--text-faint))] hover:text-[hsl(var(--text-muted))] transition-colors"
                aria-label="Regenerate response"
              >
                <RotateCcw className="w-3 h-3" />
                Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
