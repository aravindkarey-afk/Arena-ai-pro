import { create } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  createdAt: number;
  error?: boolean;
}

export interface Chat {
  id: string;
  title: string;
  model: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  badge?: string;
  color: string;
}

export const AI_MODELS: AIModel[] = [
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', description: 'Most capable GPT model', badge: 'Flagship', color: 'from-green-500 to-emerald-600' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', description: 'Fast and affordable', badge: 'Fast', color: 'from-green-400 to-emerald-500' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'OpenAI', description: 'Quick and efficient', color: 'from-green-300 to-emerald-400' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', description: 'Best for reasoning & code', badge: 'Smart', color: 'from-orange-500 to-amber-600' },
  { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', provider: 'Anthropic', description: 'Fast Claude model', badge: 'Fast', color: 'from-orange-400 to-amber-500' },
  { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', provider: 'Anthropic', description: 'Most powerful Claude', color: 'from-orange-600 to-red-600' },
  { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash', provider: 'Google', description: 'Latest Gemini model', badge: 'New', color: 'from-blue-500 to-cyan-600' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', description: 'Long context multimodal', color: 'from-blue-400 to-cyan-500' },
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', description: 'Fast Gemini model', badge: 'Fast', color: 'from-blue-300 to-cyan-400' },
  { id: 'deepseek-chat', name: 'DeepSeek V3', provider: 'DeepSeek', description: 'Powerful open-source model', badge: 'Open', color: 'from-indigo-500 to-blue-600' },
  { id: 'deepseek-reasoner', name: 'DeepSeek R1', provider: 'DeepSeek', description: 'Advanced reasoning model', badge: 'Reason', color: 'from-indigo-600 to-purple-600' },
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', provider: 'Groq', description: 'Meta Llama via Groq', badge: 'Fast', color: 'from-purple-500 to-violet-600' },
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B', provider: 'Groq', description: 'Instant responses', badge: 'Instant', color: 'from-purple-400 to-violet-500' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', provider: 'Groq', description: 'MoE model via Groq', color: 'from-rose-500 to-pink-600' },
  { id: 'mistral-large-latest', name: 'Mistral Large', provider: 'Mistral AI', description: 'Top Mistral model', color: 'from-teal-500 to-cyan-600' },
  { id: 'mistral-small-latest', name: 'Mistral Small', provider: 'Mistral AI', description: 'Efficient and capable', badge: 'Fast', color: 'from-teal-400 to-cyan-500' },
];

function genId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function loadChats(): Chat[] {
  try {
    const raw = localStorage.getItem('ai-arena-chats');
    return raw ? (JSON.parse(raw) as Chat[]) : [];
  } catch {
    return [];
  }
}

function saveChats(chats: Chat[]): void {
  try {
    localStorage.setItem('ai-arena-chats', JSON.stringify(chats.slice(0, 100)));
  } catch { /* quota exceeded */ }
}

interface ChatStore {
  chats: Chat[];
  activeChatId: string | null;
  selectedModel: string;
  isStreaming: boolean;
  sidebarOpen: boolean;
  activeChat: () => Chat | null;
  setModel: (model: string) => void;
  setSidebarOpen: (open: boolean) => void;
  newChat: () => string;
  selectChat: (id: string) => void;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  addUserMessage: (content: string) => string;
  startAssistantMessage: (chatId: string, model: string) => string;
  appendToMessage: (chatId: string, msgId: string, chunk: string) => void;
  finalizeMessage: (chatId: string, msgId: string, error?: boolean) => void;
  setStreaming: (v: boolean) => void;
  regenerateLast: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  chats: loadChats(),
  activeChatId: null,
  selectedModel: 'gpt-4o',
  isStreaming: false,
  sidebarOpen: true,

  activeChat: () => {
    const { chats, activeChatId } = get();
    return chats.find(c => c.id === activeChatId) ?? null;
  },

  setModel: (model) => set({ selectedModel: model }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  newChat: () => {
    const id = genId();
    const chat: Chat = {
      id,
      title: 'New Chat',
      model: get().selectedModel,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set(s => {
      const chats = [chat, ...s.chats];
      saveChats(chats);
      return { chats, activeChatId: id };
    });
    return id;
  },

  selectChat: (id) => set({ activeChatId: id }),

  deleteChat: (id) => set(s => {
    const chats = s.chats.filter(c => c.id !== id);
    saveChats(chats);
    const activeChatId = s.activeChatId === id ? (chats[0]?.id ?? null) : s.activeChatId;
    return { chats, activeChatId };
  }),

  renameChat: (id, title) => set(s => {
    const chats = s.chats.map(c => c.id === id ? { ...c, title } : c);
    saveChats(chats);
    return { chats };
  }),

  addUserMessage: (content) => {
    let chatId = get().activeChatId;
    if (!chatId) chatId = get().newChat();
    const msgId = genId();
    const msg: Message = { id: msgId, role: 'user', content, createdAt: Date.now() };
    set(s => {
      const chats = s.chats.map(c => {
        if (c.id !== chatId) return c;
        const messages = [...c.messages, msg];
        const title = c.messages.length === 0 ? content.slice(0, 50) : c.title;
        return { ...c, messages, title, updatedAt: Date.now() };
      });
      saveChats(chats);
      return { chats };
    });
    return chatId!;
  },

  startAssistantMessage: (chatId, model) => {
    const msgId = genId();
    const msg: Message = { id: msgId, role: 'assistant', content: '', model, createdAt: Date.now() };
    set(s => {
      const chats = s.chats.map(c =>
        c.id === chatId ? { ...c, messages: [...c.messages, msg], updatedAt: Date.now() } : c
      );
      saveChats(chats);
      return { chats };
    });
    return msgId;
  },

  appendToMessage: (chatId, msgId, chunk) => {
    set(s => {
      const chats = s.chats.map(c => {
        if (c.id !== chatId) return c;
        const messages = c.messages.map(m =>
          m.id === msgId ? { ...m, content: m.content + chunk } : m
        );
        return { ...c, messages };
      });
      return { chats };
    });
  },

  finalizeMessage: (chatId, msgId, error) => {
    set(s => {
      const chats = s.chats.map(c => {
        if (c.id !== chatId) return c;
        const messages = c.messages.map(m =>
          m.id === msgId ? { ...m, ...(error ? { error: true } : {}) } : m
        );
        return { ...c, messages, updatedAt: Date.now() };
      });
      saveChats(chats);
      return { chats };
    });
  },

  setStreaming: (v) => set({ isStreaming: v }),

  regenerateLast: () => {
    const chat = get().activeChat();
    if (!chat) return;
    const lastUser = [...chat.messages].reverse().find(m => m.role === 'user');
    if (!lastUser) return;
    // Remove last assistant message if present
    set(s => {
      const chats = s.chats.map(c => {
        if (c.id !== chat.id) return c;
        const msgs = [...c.messages];
        if (msgs[msgs.length - 1]?.role === 'assistant') msgs.pop();
        return { ...c, messages: msgs };
      });
      saveChats(chats);
      return { chats };
    });
  },
}));
