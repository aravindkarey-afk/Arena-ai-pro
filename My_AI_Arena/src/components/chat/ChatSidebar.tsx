import { useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, MessageSquare, Trash2, Edit2, Check, X, Zap, ChevronLeft } from 'lucide-react';
import { useChatStore } from '@/lib/chat-store';

export default function ChatSidebar() {
  const { chats, activeChatId, sidebarOpen, newChat, selectChat, deleteChat, renameChat, setSidebarOpen } = useChatStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleNew = () => { newChat(); };

  const startEdit = (id: string, title: string) => {
    setEditingId(id);
    setEditTitle(title);
  };

  const commitEdit = () => {
    if (editingId && editTitle.trim()) renameChat(editingId, editTitle.trim());
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={[
          'fixed lg:relative inset-y-0 left-0 z-40 flex flex-col w-64 bg-[hsl(var(--surface-darker))] border-r border-[hsl(var(--border-subtle))] transition-transform duration-200',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden lg:border-0',
        ].join(' ')}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border-subtle))]">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm text-foreground">My AI Arena</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:flex hidden p-1 rounded-md text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors"
            aria-label="Close sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat */}
        <div className="px-3 py-3">
          <button
            onClick={handleNew}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[hsl(var(--border-subtle))] text-sm text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] hover:border-[hsl(var(--border-faint))] transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5">
          {chats.length === 0 && (
            <p className="text-xs text-[hsl(var(--text-faint))] text-center mt-8 px-4">No chats yet. Start a new conversation!</p>
          )}
          {chats.map(chat => (
            <div
              key={chat.id}
              className={[
                'group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors',
                chat.id === activeChatId
                  ? 'bg-[hsl(var(--surface-mid))] text-foreground'
                  : 'text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--surface-dark))] hover:text-foreground',
              ].join(' ')}
              onClick={() => selectChat(chat.id)}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />
              {editingId === chat.id ? (
                <div className="flex-1 flex items-center gap-1" onClick={e => e.stopPropagation()}>
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditTitle(e.target.value)}
                    onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditingId(null); }}
                    className="flex-1 bg-transparent text-xs text-foreground outline-none border-b border-primary"
                  />
                  <button onClick={commitEdit} className="text-primary hover:text-primary/80"><Check className="w-3 h-3" /></button>
                  <button onClick={() => setEditingId(null)} className="text-[hsl(var(--text-muted))] hover:text-foreground"><X className="w-3 h-3" /></button>
                </div>
              ) : (
                <>
                  <span className="flex-1 text-xs truncate">{chat.title}</span>
                  <div className="hidden group-hover:flex items-center gap-0.5">
                    <button
                      onClick={e => { e.stopPropagation(); startEdit(chat.id, chat.title); }}
                      className="p-1 rounded hover:bg-[hsl(var(--surface-subtle))] text-[hsl(var(--text-faint))] hover:text-foreground transition-colors"
                      aria-label="Rename chat"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); deleteChat(chat.id); }}
                      className="p-1 rounded hover:bg-destructive/20 text-[hsl(var(--text-faint))] hover:text-destructive transition-colors"
                      aria-label="Delete chat"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-[hsl(var(--border-subtle))]">
          <Link
            to="/login"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[9px] font-bold text-white">U</div>
            <span>Sign in to save chats</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
