import { createContext } from 'react';
import type { AuthUser, Credentials } from '../lib/auth-api';

export type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  // The session could not be checked (no connection), so it is unknown whether the user is signed in.
  isUnavailable: boolean;
  isRetrying: boolean;
  retry: () => Promise<void>;
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (credentials: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
