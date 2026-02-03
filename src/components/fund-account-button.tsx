'use client';

import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

/**
 * FundAccountButton — Triggers Coinbase Onramp to buy USDC with credit card / bank.
 * Opens the Coinbase Commerce flow in a popup or redirect.
 */
export default function FundAccountButton({
  className,
  variant = 'brand-outline',
  size = 'default',
}: {
  className?: string;
  variant?: 'brand' | 'brand-outline' | 'outline' | 'default';
  size?: 'default' | 'sm' | 'lg' | 'xl';
}) {
  const { authenticated, user, login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleFund = async () => {
    if (!authenticated) {
      login();
      return;
    }

    const walletAddress = user?.wallet?.address;
    if (!walletAddress) return;

    setLoading(true);

    try {
      // Use Coinbase Onramp URL directly
      // This is the simplest integration — opens in a new tab
      const appId = process.env.NEXT_PUBLIC_COINBASE_APP_ID || '';
      const returnUrl = encodeURIComponent(
        `${window.location.origin}?deposit_success=true`,
      );

      const onrampUrl = appId
        ? `https://pay.coinbase.com/buy/select-asset?appId=${appId}&addresses={"${walletAddress}":["solana"]}&defaultAsset=USDC&defaultNetwork=solana&presetFiatAmount=50&fiatCurrency=USD&redirectUrl=${returnUrl}`
        : `https://pay.coinbase.com/buy/select-asset?addresses={"${walletAddress}":["solana"]}&defaultAsset=USDC&defaultNetwork=solana&presetFiatAmount=50&fiatCurrency=USD`;

      // Open in new window (popup)
      const popup = window.open(
        onrampUrl,
        'coinbase-onramp',
        'width=460,height=720,menubar=no,toolbar=no',
      );

      // Fallback: if popup blocked, redirect
      if (!popup || popup.closed) {
        window.location.href = onrampUrl;
      }
    } catch (err) {
      console.error('Coinbase Onramp error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleFund}
      variant={variant}
      size={size}
      className={className}
      disabled={loading}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Loading…
        </span>
      ) : (
        <span className="flex items-center gap-2">
          💳 Fund Account
        </span>
      )}
    </Button>
  );
}
