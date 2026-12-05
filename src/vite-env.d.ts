/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface Window {
  __conduit_debug__?: {
    getToken(): string | null;
    getAuthState(): 'authenticated' | 'unauthenticated' | 'unavailable' | 'loading';
    getCurrentUser(): import('./shared/api/types').User | null;
  };
}
