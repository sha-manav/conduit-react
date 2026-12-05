import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, TOKEN_KEY, api } from '../api/client';
import type { User } from '../api/types';
import { AuthContext, type AuthStatus } from './context';

interface AuthState {
  user: User | null;
  status: AuthStatus;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<AuthState>(() => ({
    user: null,
    status: localStorage.getItem(TOKEN_KEY) ? 'loading' : 'unauthenticated',
  }));
  const [attempt, setAttempt] = useState(0);

  // Boot: validate the stored token. 4xx clears it, anything else keeps it ('unavailable').
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    let cancelled = false;
    api
      .getCurrentUser()
      .then((user) => {
        if (cancelled) return;
        setState((s) => (s.status === 'loading' ? { user, status: 'authenticated' } : s));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const clientError = err instanceof ApiError && err.status !== null && err.status < 500;
        if (clientError) localStorage.removeItem(TOKEN_KEY);
        setState((s) =>
          s.status === 'loading'
            ? { user: null, status: clientError ? 'unauthenticated' : 'unavailable' }
            : s,
        );
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const login = useCallback(
    (user: User) => {
      localStorage.setItem(TOKEN_KEY, user.token);
      setState({ user, status: 'authenticated' });
      void queryClient.invalidateQueries();
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setState({ user: null, status: 'unauthenticated' });
    void queryClient.invalidateQueries();
  }, [queryClient]);

  const setUser = useCallback((user: User) => {
    localStorage.setItem(TOKEN_KEY, user.token);
    setState({ user, status: 'authenticated' });
  }, []);

  const retry = useCallback(() => {
    setState((s) => (s.status === 'unavailable' ? { user: null, status: 'loading' } : s));
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    window.__conduit_debug__ = {
      getToken: () => localStorage.getItem(TOKEN_KEY),
      getAuthState: () => state.status,
      getCurrentUser: () => state.user,
    };
  }, [state]);

  const value = useMemo(
    () => ({ user: state.user, status: state.status, login, logout, setUser, retry }),
    [state, login, logout, setUser, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
