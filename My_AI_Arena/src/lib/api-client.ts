// Typed API client for all backend endpoints

const BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('arena_token');
}

export function setToken(token: string): void {
  localStorage.setItem('arena_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('arena_token');
  localStorage.removeItem('arena_user');
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = res.headers.get('content-type') ?? '';
  const raw = await res.text();
  let payload: unknown;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const apiError = payload && typeof payload === 'object' && 'error' in payload
      ? String((payload as { error: unknown }).error)
      : null;
    if (apiError) throw new Error(apiError);
    if (contentType.includes('text/html')) {
      throw new Error(`API endpoint returned HTML (HTTP ${res.status}). Check the Vercel API deployment.`);
    }
    throw new Error(`Request failed (HTTP ${res.status}).`);
  }
  if (payload === null) {
    throw new Error(contentType.includes('text/html')
      ? 'The server returned a web page instead of API data. Check the Vercel API deployment.'
      : 'The server returned an invalid API response.');
  }
  return payload as T;
}

export interface UserProfile { id: string; name: string; email: string; role: string; bio?: string; avatar_url?: string; created_at: string; is_banned?: boolean; }
export interface Conversation { id: string; title: string; model: string; created_at: string; updated_at: string; message_count: number; }
export interface Message { id: string; role: 'user' | 'assistant'; content: string; model?: string; created_at: string; }
export interface Session { access_token: string; refresh_token: string; expires_at: number; }

export const api = {
  auth: {
    register: (email: string, password: string, name: string) =>
      request<{ message: string }>('POST', '/auth/register', { email, password, name }),
    login: (email: string, password: string) =>
      request<{ session: Session; user: { id: string; email: string; profile: UserProfile } }>('POST', '/auth/login', { email, password }),
    logout: () => request<{ message: string }>('POST', '/auth/logout'),
    me: () => request<{ user: { id: string; email: string; role: string }; profile: UserProfile }>('GET', '/auth/me'),
    resetPassword: (email: string) => request<{ message: string }>('POST', '/auth/reset-password', { email }),
    updatePassword: (password: string) => request<{ message: string }>('POST', '/auth/update-password', { password }),
    googleUrl: () => request<{ url: string }>('GET', '/auth/google'),
  },
  profile: {
    get: () => request<UserProfile>('GET', '/users/profile'),
    update: (data: Partial<UserProfile>) => request<UserProfile>('PUT', '/users/profile', data),
  },
  conversations: {
    list: () => request<Conversation[]>('GET', '/conversations'),
    create: (title: string, model: string) => request<Conversation>('POST', '/conversations', { title, model }),
    get: (id: string) => request<Conversation & { messages: Message[] }>('GET', '/conversations/' + id),
    delete: (id: string) => request<{ message: string }>('DELETE', '/conversations/' + id),
  },
  stats: {
    user: () => request<{ conversations: number; messages: number; modelUsage: Record<string, number> }>('GET', '/stats'),
  },
  admin: {
    users: (page = 1) => request<{ users: UserProfile[]; total: number; page: number; limit: number }>('GET', '/admin/users?page=' + page),
    updateUser: (id: string, data: { role?: string; is_banned?: boolean }) => request<UserProfile>('PUT', '/admin/users/' + id, data),
    stats: () => request<{ totalUsers: number; totalConversations: number; totalMessages: number; modelUsage: Record<string, number> }>('GET', '/admin/stats'),
    setup: () => request<{ secrets: Array<{ key: string; label: string; category: string; url: string; configured: boolean }>; configuredCount: number; totalCount: number }>('GET', '/admin/setup'),
  },
};