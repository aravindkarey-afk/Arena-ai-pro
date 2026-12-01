import { RouteObject } from 'react-router';
import { lazy } from 'react';
import HomePage from './pages/index';
import LoginPage from './pages/login';
import ChatPage from './pages/chat';
import SignupPage from './pages/signup';
import ForgotPasswordPage from './pages/forgot-password';
import ResetPasswordPage from './pages/reset-password';
import DashboardPage from './pages/dashboard';
import ComparePage from './pages/compare';
import SettingsPage from './pages/settings';
import AdminPage from './pages/admin';
import SetupPage from './pages/setup';
import AuthCallbackPage from './pages/auth/callback';
import ProdNotFoundPage from './pages/_404';

const ToolsPage = lazy(() => import('./pages/tools/[toolId]'));

const NotFoundPage = ProdNotFoundPage;

export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/chat', element: <ChatPage /> },
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/compare', element: <ComparePage /> },
  { path: '/tools', element: <ToolsPage /> },
  { path: '/tools/:toolId', element: <ToolsPage /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/admin', element: <AdminPage /> },
  { path: '/setup', element: <SetupPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  { id: 'airo-not-found', path: '*', element: <NotFoundPage /> },
];

export type Path = '/' | '/login' | '/signup' | '/forgot-password' | '/reset-password' | '/chat' | '/dashboard' | '/compare' | '/tools' | '/settings' | '/admin' | '/setup' | '/auth/callback';
export type Params = Record<string, string | undefined>;