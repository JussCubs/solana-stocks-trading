'use client';

import { PrivyProvider, usePrivy } from '@privy-io/react-auth';
import { toSolanaWalletConnectors } from '@privy-io/react-auth/solana';
import { ReactNode } from 'react';
import { AuthContext } from '@/hooks/use-auth';

const solanaConnectors = toSolanaWalletConnectors({
  shouldAutoConnect: true,
});

const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID || '';
const IS_PRIVY_CONFIGURED = PRIVY_APP_ID.startsWith('cl');

/** Bridge: reads from real Privy and writes to our AuthContext */
function PrivyAuthBridge({ children }: { children: ReactNode }) {
  const privy = usePrivy();
  return (
    <AuthContext.Provider
      value={{
        ready: privy.ready,
        authenticated: privy.authenticated,
        login: privy.login,
        logout: privy.logout,
        user: privy.user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default function PrivyProviderWrapper({ children }: { children: ReactNode }) {
  // When Privy is not configured, render children with mock auth context (default from AuthContext)
  if (!IS_PRIVY_CONFIGURED) {
    return <>{children}</>;
  }

  return (
    <PrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        appearance: {
          theme: 'dark',
          accentColor: '#00C805',
          logo: '/logo.svg',
          showWalletLoginFirst: false,
          landingHeader: 'Trade stocks on-chain',
          loginMessage:
            'Sign in to start trading tokenized stocks, ETFs, and gold — 24/7 on Solana.',
        },
        loginMethods: ['email', 'google', 'apple'],
        embeddedWallets: {
          solana: {
            createOnLogin: 'all-users',
          },
        },
        externalWallets: {
          solana: {
            connectors: solanaConnectors,
          },
        },
      }}
    >
      <PrivyAuthBridge>{children}</PrivyAuthBridge>
    </PrivyProvider>
  );
}
