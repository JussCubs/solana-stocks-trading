'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { TokenLogo } from '@/components/stock-card';
import BuySellModal from '@/components/buy-sell-modal';
import FundAccountButton from '@/components/fund-account-button';
import TradingViewChart from '@/components/trading-view-chart';
import {
  getTokenByTicker,
  getTokensBySector,
  SECTOR_INFO,
  type TokenInfo,
} from '@/lib/token-registry';
import { startPricePolling, type PriceMap, formatTokenPrice } from '@/lib/price-service';
import { cn, formatCurrency, formatPercent } from '@/lib/utils';

export default function TradePage() {
  const params = useParams();
  const router = useRouter();
  const { authenticated, login } = useAuth();
  const ticker = (params?.ticker as string)?.toUpperCase();

  const [prices, setPrices] = useState<PriceMap>({});
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'buy' | 'sell'>('buy');

  const token = useMemo(() => getTokenByTicker(ticker), [ticker]);

  // Dynamic page title
  useEffect(() => {
    if (token) {
      document.title = `${token.ticker} — ${token.name} | ChainTrade`;
    }
  }, [token]);

  // Poll prices
  useEffect(() => {
    const stop = startPricePolling((p) => setPrices(p));
    return stop;
  }, []);

  if (!token) {
    return (
      <div className="container py-20 text-center">
        <span className="text-5xl mb-4 block">🤔</span>
        <h1 className="text-2xl font-bold mb-2">Stock not found</h1>
        <p className="text-muted-foreground mb-6">
          &quot;{ticker}&quot; isn&apos;t in our registry yet.
        </p>
        <Link href="/markets">
          <Button variant="brand">Browse Markets</Button>
        </Link>
      </div>
    );
  }

  const priceData = prices[token.mint];
  const price = priceData?.price ?? 0;
  const change24h = priceData?.change24h ?? 0;
  const isPositive = change24h >= 0;

  // Related stocks in same sector
  const relatedTokens = getTokensBySector(token.sector)
    .filter((t) => t.ticker !== token.ticker)
    .slice(0, 4);

  const handleBuy = () => {
    if (!authenticated) {
      login();
      return;
    }
    setModalMode('buy');
    setShowModal(true);
  };

  const handleSell = () => {
    if (!authenticated) {
      login();
      return;
    }
    setModalMode('sell');
    setShowModal(true);
  };

  return (
    <>
      <div className="container py-4 md:py-8 max-w-4xl">
        {/* Back nav */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back
        </button>

        {/* ── Stock Header ──────────────────────────────────────────────── */}
        <div className="flex items-start gap-4 mb-6">
          <TokenLogo token={token} size={56} />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold">{token.ticker}</h1>
              <span className="px-2 py-0.5 rounded-md bg-secondary text-xs text-muted-foreground">
                {token.xTicker}
              </span>
            </div>
            <p className="text-muted-foreground text-sm">{token.name}</p>

            {/* Sector badge */}
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-xs">
                {SECTOR_INFO[token.sector]?.emoji} {SECTOR_INFO[token.sector]?.label}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {token.assetType}
              </span>
            </div>
          </div>
        </div>

        {/* ── Price Display ─────────────────────────────────────────────── */}
        <div className="mb-6">
          <div className="flex items-end gap-3">
            <span className="text-4xl md:text-5xl font-bold font-mono">
              {price > 0 ? formatTokenPrice(price) : '—'}
            </span>
            {change24h !== undefined && price > 0 && (
              <span
                className={cn(
                  'text-lg font-semibold mb-1',
                  isPositive ? 'text-brand-green' : 'text-brand-red',
                )}
              >
                {formatPercent(change24h)}
              </span>
            )}
          </div>
          {price > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              via Jupiter • Updated every 10s
            </p>
          )}
        </div>

        {/* ── Price Chart (TradingView lightweight-charts) ─────────────── */}
        <div className="mb-6">
          <TradingViewChart
            ticker={token.ticker}
            mint={token.mint}
            currentPrice={price}
            isPositive={isPositive}
          />
        </div>

        {/* ── Buy / Sell Buttons ─────────────────────────────────────────── */}
        <div className="flex gap-3 mb-8">
          <Button
            onClick={handleBuy}
            variant="brand"
            size="xl"
            className="flex-1"
          >
            Buy {token.ticker}
          </Button>
          <Button
            onClick={handleSell}
            variant="outline"
            size="xl"
            className="flex-1 border-brand-red text-brand-red hover:bg-brand-red hover:text-white"
          >
            Sell
          </Button>
        </div>

        {/* ── About ─────────────────────────────────────────────────────── */}
        {token.description && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-2">About {token.ticker}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {token.description}
            </p>
          </div>
        )}

        {/* ── Token Details ─────────────────────────────────────────────── */}
        <div className="mb-8 p-4 rounded-2xl bg-card border border-border">
          <h3 className="text-sm font-semibold mb-3">Token Details</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted-foreground text-xs">Protocol</span>
              <p className="font-medium capitalize">{token.protocol}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Decimals</span>
              <p className="font-medium">{token.decimals}</p>
            </div>
            <div className="col-span-2">
              <span className="text-muted-foreground text-xs">Mint Address</span>
              <p className="font-mono text-xs break-all">{token.mint}</p>
            </div>
            <div className="col-span-2">
              <a
                href={`https://solscan.io/token/${token.mint}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary text-xs hover:underline"
              >
                View on Solscan →
              </a>
            </div>
          </div>
        </div>

        {/* ── Related Stocks ────────────────────────────────────────────── */}
        {relatedTokens.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-3">
              More {SECTOR_INFO[token.sector]?.label}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {relatedTokens.map((t) => {
                const pd = prices[t.mint];
                return (
                  <Link
                    key={t.ticker}
                    href={`/trade/${t.ticker}`}
                    className="flex items-center gap-2 p-3 rounded-xl bg-card border border-border hover:border-primary/30 transition-all tap-target"
                  >
                    <TokenLogo token={t} size={32} />
                    <div className="min-w-0">
                      <span className="text-sm font-semibold">{t.ticker}</span>
                      <p className="text-xs text-muted-foreground truncate">
                        {pd?.price ? formatCurrency(pd.price) : '—'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Mobile Sticky Buy/Sell Bar ──────────────────────────────────── */}
      <div className="md:hidden fixed bottom-16 left-0 right-0 z-40 bg-background/95 backdrop-blur-xl border-t border-border px-4 py-3 safe-area-bottom">
        <div className="flex gap-2">
          <Button onClick={handleBuy} variant="brand" size="lg" className="flex-1">
            Buy
          </Button>
          <Button
            onClick={handleSell}
            variant="outline"
            size="lg"
            className="flex-1 border-brand-red text-brand-red"
          >
            Sell
          </Button>
        </div>
      </div>

      {/* ── Trade Modal ────────────────────────────────────────────────── */}
      {showModal && (
        <BuySellModal
          token={token}
          price={price}
          mode={modalMode}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            // Could refresh portfolio here
          }}
        />
      )}
    </>
  );
}
