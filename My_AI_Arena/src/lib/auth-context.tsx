import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, setToken, clearToken, type UserProfile } from './api-client';

interface AuthUser { id: string; email: string; role: string; profile: UserProfile | null; }

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('arena_token');
    if (!token) { setLoading(false); return; }
    api.auth.me().then(data => {
      setUser({ id: data.user.id, email: data.user.email, role: data.user.role, profile: data.profile });
    }).catch(() => { clearToken(); }).finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api.auth.login(email, password);
    setToken(data.session.access_token);
    setUser({ id: data.user.id, email: data.user.email, role: data.user.profile?.role ?? 'user', profile: data.user.profile });
  };

  const register = async (email: string, password: string, name: string) => {
    await api.auth.register(email, password, name);
  };

  const logout = async () => {
    await api.auth.logout().catch(() => {});
    clearToken();
    setUser(null);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    const updated = await api.profile.update(data);
    setUser(prev => prev ? { ...prev, profile: updated } : null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}