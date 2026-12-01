import { useEffect, useRef, useCallback } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, Sparkles } from 'lucide-react';
import { useChatStore, AI_MODELS } from '@/lib/chat-store';
import ChatSidebar from '@/components/chat/ChatSidebar';
import ChatMessage from '@/components/chat/ChatMessage';
import ChatInput from '@/components/chat/ChatInput';
import ModelSelector from '@/components/chat/ModelSelector';

const NL = String.fromCharCode(10);

const SUGGESTED_PROMPTS = [
  'Explain quantum computing in simple terms',
  'Write a Python function to sort a list of dictionaries',
  'What are the best practices for React performance?',
  'Help me write a professional email to my team',
  'Compare REST vs GraphQL APIs',
  'Explain the difference between TCP and UDP',
];

export default function ChatPage() {
  const {
    activeChatId, selectedModel, isStreaming, sidebarOpen,
    activeChat, newChat, addUserMessage, startAssistantMessage,
    appendToMessage, finalizeMessage, setStreaming, setSidebarOpen, regenerateLast,
  } = useChatStore();

  const chat = activeChat();
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages.length, isStreaming]);

  // Create initial chat on mount if none
  useEffect(() => {
    if (!activeChatId) newChat();
  }, [activeChatId, newChat]);

  const sendMessage = useCallback(async (content: string, files: File[] = []) => {
    if ((!content.trim() && files.length === 0) || isStreaming) return;

    // Text files are included as clearly delimited context. Binary formats are
    // intentionally not accepted until server-side parsers are configured.
    let requestContent = content.trim();
    for (const file of files) {
      if (file.size > 12 * 1024) {
        requestContent += `\n\n[${file.name} skipped: text attachments must be 12 KB or smaller.]`;
        continue;
      }
      const text = await file.text();
      requestContent += `\n\n--- Attached file: ${file.name} ---\n${text}\n--- End of ${file.name} ---`;
    }
    if (!requestContent.trim()) return;

    const chatId = addUserMessage(requestContent);
    const model = selectedModel;
    const msgId = startAssistantMessage(chatId, model);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const currentChat = useChatStore.getState().chats.find(c => c.id === chatId);
      const messages = (currentChat?.messages ?? [])
        .filter(m => m.id !== msgId)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, model }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        appendToMessage(chatId, msgId, err.error ?? 'Request failed');
        finalizeMessage(chatId, msgId, true);
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const raw = decoder.decode(value, { stream: true });
        for (const line of raw.split(NL)) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) appendToMessage(chatId, msgId, parsed.content);
          } catch { /* skip */ }
        }
      }
      finalizeMessage(chatId, msgId);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        appendToMessage(chatId, msgId, 'Connection error. Please check your API keys and try again.');
        finalizeMessage(chatId, msgId, true);
      } else {
        finalizeMessage(chatId, msgId);
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }, [isStreaming, selectedModel, addUserMessage, startAssistantMessage, appendToMessage, finalizeMessage, setStreaming]);

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRegenerate = useCallback(async () => {
    regenerateLast();
    const chat2 = useChatStore.getState().activeChat();
    const lastUser = chat2?.messages.slice().reverse().find(m => m.role === 'user');
    if (lastUser) await sendMessage(lastUser.content);
  }, [regenerateLast, sendMessage]);

  const currentModel = AI_MODELS.find(m => m.id === selectedModel);

  return (
    <>
      <Helmet>
        <title>Chat — Arena AI</title>
        <meta name="description" content="Chat with GPT-4o, Claude, Gemini and more AI models on Arena AI." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="flex h-screen bg-background overflow-hidden">
        {/* Sidebar */}
        <ChatSidebar />

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-darker))] shrink-0">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg text-[hsl(var(--text-muted))] hover:text-foreground hover:bg-[hsl(var(--surface-mid))] transition-colors"
                aria-label="Open sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <ModelSelector />
            <div className="flex-1" />
            {currentModel && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-[hsl(var(--text-faint))]">
                <div className={'w-2 h-2 rounded-full bg-gradient-to-br ' + currentModel.color} />
                <span>{currentModel.provider}</span>
              </div>
            )}
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto">
            {(!chat || chat.messages.length === 0) ? (
              /* Empty state */
              <div className="flex flex-col items-center justify-center h-full px-4 py-12">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="text-center mb-10"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Sparkles className="w-7 h-7 text-white" />
                  </div>
                  <h1 className="text-2xl font-bold text-foreground mb-2">
                    What can I help you with?
                  </h1>
                  <p className="text-sm text-[hsl(var(--text-muted))]">
                    Using <span className="text-foreground font-medium">{currentModel?.name ?? selectedModel}</span> by {currentModel?.provider}
                  </p>
                </motion.div>

                {/* Suggested prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-2xl">
                  {SUGGESTED_PROMPTS.map((prompt, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      onClick={() => sendMessage(prompt)}
                      className="text-left px-4 py-3 rounded-xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-dark))] text-sm text-[hsl(var(--text-muted))] hover:text-foreground hover:border-[hsl(var(--border-faint))] hover:bg-[hsl(var(--surface-mid))] transition-all duration-200"
                    >
                      {prompt}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto px-4 py-6">
                <AnimatePresence initial={false}>
                  {chat.messages.map((msg, idx) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <ChatMessage
                        message={msg}
                        isStreaming={isStreaming && idx === chat.messages.length - 1 && msg.role === 'assistant'}
                        isLast={idx === chat.messages.length - 1}
                        onRegenerate={msg.role === 'assistant' ? handleRegenerate : undefined}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="shrink-0 border-t border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-darker))]">
            <div className="max-w-3xl mx-auto">
              <ChatInput
                onSend={sendMessage}
                isStreaming={isStreaming}
                onStop={handleStop}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
