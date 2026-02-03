'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { TokenLogo } from '@/components/stock-card';
import FundAccountButton from '@/components/fund-account-button';
import BuySellModal from '@/components/buy-sell-modal';
import {
  getAllTokens,
  getTokenByMint,
  type TokenInfo,
} from '@/lib/token-registry';
import { startPricePolling, type PriceMap } from '@/lib/price-service';
import { cn, formatCurrency, formatPercent } from '@/lib/utils';

// Solana RPC for fetching token accounts
const HELIUS_RPC =
  process.env.NEXT_PUBLIC_HELIUS_RPC_URL || 'https://api.mainnet-beta.solana.com';

interface Holding {
  token: TokenInfo;
  balance: number; // Human-readable token amount
  price: number;
  value: number;   // balance * price
}

export default function PortfolioPage() {
  const { ready, authenticated, login, user } = useAuth();
  const [prices, setPrices] = useState<PriceMap>({});
  const [balances, setBalances] = useState<Record<string, number>>({}); // mint → balance
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalToken, setModalToken] = useState<TokenInfo | null>(null);
  const [modalMode, setModalMode] = useState<'buy' | 'sell'>('sell');

  const walletAddress = user?.wallet?.address;

  // Poll prices
  useEffect(() => {
    const stop = startPricePolling((p) => setPrices(p));
    return stop;
  }, []);

  // Fetch token balances from Solana RPC
  const fetchBalances = useCallback(async () => {
    if (!walletAddress) return;

    setLoading(true);
    try {
      // Use getTokenAccountsByOwner to get all SPL token balances
      const response = await fetch(HELIUS_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getTokenAccountsByOwner',
          params: [
            walletAddress,
            { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
            { encoding: 'jsonParsed' },
          ],
        }),
      });

      const json = await response.json();
      const accounts = json.result?.value || [];
      const newBalances: Record<string, number> = {};

      for (const account of accounts) {
        const info = account.account?.data?.parsed?.info;
        if (!info) continue;

        const mint = info.mint;
        const amount = parseFloat(info.tokenAmount?.uiAmountString || '0');
        if (amount > 0) {
          newBalances[mint] = amount;
        }
      }

      // Also fetch SOL balance
      const solResponse = await fetch(HELIUS_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 2,
          method: 'getBalance',
          params: [walletAddress],
        }),
      });

      const solJson = await solResponse.json();
      const solLamports = solJson.result?.value || 0;
      if (solLamports > 0) {
        newBalances['So11111111111111111111111111111111111111112'] =
          solLamports / 1e9;
      }

      setBalances(newBalances);
    } catch (err) {
      console.error('Failed to fetch balances:', err);
    } finally {
      setLoading(false);
    }
  }, [walletAddress]);

  // Fetch balances on mount + every 30s
  useEffect(() => {
    if (!walletAddress) {
      setLoading(false);
      return;
    }
    fetchBalances();
    const interval = setInterval(fetchBalances, 30_000);
    return () => clearInterval(interval);
  }, [walletAddress, fetchBalances]);

  // Build holdings from balances + registry + prices
  const holdings = useMemo(() => {
    const result: Holding[] = [];

    for (const [mint, balance] of Object.entries(balances)) {
      const token = getTokenByMint(mint);
      if (!token || balance <= 0) continue;

      const priceData = prices[mint];
      const price = priceData?.price ?? 0;

      result.push({
        token,
        balance,
        price,
        value: balance * price,
      });
    }

    // Sort by value descending
    result.sort((a, b) => b.value - a.value);
    return result;
  }, [balances, prices]);

  const totalValue = holdings.reduce((sum, h) => sum + h.value, 0);

  // ── Not authenticated ────────────────────────────────────────────────
  if (ready && !authenticated) {
    return (
      <div className="container py-20 text-center max-w-md mx-auto">
        <span className="text-5xl mb-4 block">💼</span>
        <h1 className="text-2xl font-bold mb-2">Your Portfolio</h1>
        <p className="text-muted-foreground mb-6">
          Sign in to view your holdings and track your P&L.
        </p>
        <Button onClick={login} variant="brand" size="lg">
          Sign In to Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-6 md:py-10 max-w-2xl">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Portfolio</h1>
        {walletAddress && (
          <p className="text-xs text-muted-foreground font-mono mt-1">
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </p>
        )}
      </div>

      {/* ── Total Value Card ──────────────────────────────────────────── */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-card to-card border border-primary/20 mb-6">
        <p className="text-sm text-muted-foreground mb-1">Total Portfolio Value</p>
        {loading ? (
          <div className="h-10 w-40 bg-secondary rounded-lg animate-pulse" />
        ) : (
          <p className="text-4xl font-bold font-mono">
            {formatCurrency(totalValue)}
          </p>
        )}
        <div className="flex gap-2 mt-4">
          <FundAccountButton variant="brand" size="sm" />
          <Link href="/markets">
            <Button variant="brand-outline" size="sm">
              Buy Stocks
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Holdings List ─────────────────────────────────────────────── */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold">
          Holdings
          {holdings.length > 0 && (
            <span className="text-sm text-muted-foreground font-normal ml-2">
              ({holdings.length})
            </span>
          )}
        </h2>
      </div>

      {loading ? (
        // Loading skeleton
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border"
            >
              <div className="w-10 h-10 rounded-full bg-secondary animate-pulse" />
              <div className="flex-1">
                <div className="h-4 w-16 bg-secondary rounded animate-pulse mb-1" />
                <div className="h-3 w-24 bg-secondary rounded animate-pulse" />
              </div>
              <div className="text-right">
                <div className="h-4 w-20 bg-secondary rounded animate-pulse mb-1" />
                <div className="h-3 w-16 bg-secondary rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : holdings.length === 0 ? (
        // Empty state
        <div className="text-center py-16 rounded-2xl border border-dashed border-border">
          <span className="text-5xl mb-4 block">📭</span>
          <h3 className="text-lg font-semibold mb-2">No holdings yet</h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
            Fund your account and buy your first stock to get started.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <FundAccountButton variant="brand" size="default" />
            <Link href="/markets">
              <Button variant="outline">Browse Markets</Button>
            </Link>
          </div>
        </div>
      ) : (
        // Holdings cards
        <div className="space-y-2">
          {holdings.map((holding) => {
            const { token, balance, price, value } = holding;
            return (
              <div
                key={token.mint}
                className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-colors cursor-pointer group"
                onClick={() => {
                  setModalToken(token);
                  setModalMode('sell');
                  setShowModal(true);
                }}
              >
                <TokenLogo token={token} size={40} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{token.ticker}</span>
                    <span className="text-xs text-muted-foreground truncate">
                      {token.name}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {balance < 0.001
                      ? balance.toFixed(8)
                      : balance < 1
                        ? balance.toFixed(6)
                        : balance.toFixed(4)}{' '}
                    shares
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-sm font-mono">
                    {formatCurrency(value)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    @ {price > 0 ? formatCurrency(price) : '—'}
                  </p>
                </div>

                {/* Hover action */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg
                    className="w-5 h-5 text-muted-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Allocation Summary ────────────────────────────────────────── */}
      {holdings.length > 0 && totalValue > 0 && (
        <div className="mt-8 p-4 rounded-2xl bg-card border border-border">
          <h3 className="text-sm font-semibold mb-3">Allocation</h3>
          <div className="space-y-2">
            {holdings.slice(0, 8).map((h) => {
              const pct = (h.value / totalValue) * 100;
              return (
                <div key={h.token.mint} className="flex items-center gap-2 text-sm">
                  <span className="w-10 text-xs font-medium">{h.token.ticker}</span>
                  <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs text-muted-foreground">
                    {pct.toFixed(1)}%
                  </span>
                </div>
              );
            })}
            {holdings.length > 8 && (
              <p className="text-xs text-muted-foreground text-center">
                + {holdings.length - 8} more
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Trade Modal ────────────────────────────────────────────────── */}
      {showModal && modalToken && (
        <BuySellModal
          token={modalToken}
          price={prices[modalToken.mint]?.price ?? 0}
          mode={modalMode}
          userBalance={balances[modalToken.mint] ?? 0}
          onClose={() => {
            setShowModal(false);
            setModalToken(null);
          }}
          onSuccess={() => {
            fetchBalances();
          }}
        />
      )}
    </div>
  );
}
