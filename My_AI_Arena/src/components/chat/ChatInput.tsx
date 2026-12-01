import { useState, useRef, useCallback } from 'react';
import { Send, Square, Paperclip, X } from 'lucide-react';

interface Props {
  onSend: (content: string, files?: File[]) => void;
  isStreaming: boolean;
  onStop: () => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, isStreaming, onStop, disabled }: Props) {
  const [value, setValue] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  }, []);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed && files.length === 0) return;
    onSend(trimmed, files.length > 0 ? files : undefined);
    setValue('');
    setFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming) handleSend();
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).filter(file =>
      /\.(txt|md|csv|json)$/i.test(file.name)
    );
    setFiles(prev => [...prev, ...picked].slice(0, 5));
    e.target.value = '';
  };

  const removeFile = (idx: number) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const canSend = (value.trim().length > 0 || files.length > 0) && !disabled;

  return (
    <div className="px-4 pb-4 pt-2">
      {/* File previews */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[hsl(var(--surface-mid))] border border-[hsl(var(--border-subtle))] text-xs text-[hsl(var(--text-muted))]">
              <Paperclip className="w-3 h-3" />
              <span className="max-w-[120px] truncate">{f.name}</span>
              <button onClick={() => removeFile(i)} className="text-[hsl(var(--text-faint))] hover:text-foreground transition-colors" aria-label="Remove file">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="flex items-end gap-2 p-3 rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-mid))] focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
        {/* Attach */}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="p-1.5 rounded-lg text-[hsl(var(--text-faint))] hover:text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--surface-subtle))] transition-colors shrink-0"
          aria-label="Attach file"
        >
          <Paperclip className="w-4 h-4" />
        </button>
        <input ref={fileRef} type="file" multiple accept=".txt,.md,.csv,.json,text/plain,text/markdown,text/csv,application/json" className="hidden" onChange={handleFile} />

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => { setValue(e.target.value); autoResize(); }}
          onKeyDown={handleKey}
          placeholder="Message Arena AI... (Shift+Enter for new line)"
          rows={1}
          disabled={disabled}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-[hsl(var(--text-faint))] resize-none outline-none leading-relaxed min-h-[24px] max-h-[200px] disabled:opacity-50"
        />

        {/* Send / Stop */}
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            className="p-2 rounded-xl bg-[hsl(var(--surface-subtle))] border border-[hsl(var(--border-subtle))] text-foreground hover:bg-[hsl(var(--border-subtle))] transition-colors shrink-0"
            aria-label="Stop generation"
          >
            <Square className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            className="p-2 rounded-xl bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="text-center text-[10px] text-[hsl(var(--text-faint))] mt-2">
        Text attachments only (TXT, MD, CSV, JSON; 12 KB max each). AI can make mistakes — verify important information.
      </p>
    </div>
  );
}
