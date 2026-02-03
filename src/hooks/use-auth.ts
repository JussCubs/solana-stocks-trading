'use client';

import { createContext, useContext } from 'react';

export interface AuthState {
  ready: boolean;
  authenticated: boolean;
  login: () => void;
  logout: () => void;
  user: any;
}

export const AuthContext = createContext<AuthState>({
  ready: true,
  authenticated: false,
  login: () => {},
  logout: () => {},
  user: null,
});

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
