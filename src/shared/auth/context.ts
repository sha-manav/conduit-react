import { createContext, useContext } from 'react';
import type { User } from '../api/types';

export type AuthStatus = 'authenticated' | 'unauthenticated' | 'unavailable' | 'loading';

export interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login(user: User): void;
  logout(): void;
  setUser(user: User): void;
  /** Re-run the boot-time GET /user after the server was unavailable. */
  retry(): void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
