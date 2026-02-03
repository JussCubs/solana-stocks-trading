'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import StockCard from '@/components/stock-card';
import FundAccountButton from '@/components/fund-account-button';
import { getFeaturedTokens } from '@/lib/token-registry';
import { startPricePolling, type PriceMap } from '@/lib/price-service';

const FEATURES = [
  {
    icon: '⏰',
    title: '24/7 Trading',
    description: 'Trade stocks any time — weekends, holidays, 3am. Markets never close on-chain.',
  },
  {
    icon: '⚡',
    title: 'Instant Settlement',
    description: 'No T+2 waiting. Your trades settle in seconds on Solana.',
  },
  {
    icon: '🔐',
    title: 'Self-Custody',
    description: 'Your keys, your stocks. No broker counterparty risk. True ownership.',
  },
  {
    icon: '🌍',
    title: 'Global Access',
    description: 'Trade US stocks from anywhere in the world. No geographic restrictions.',
  },
  {
    icon: '💳',
    title: 'Easy Funding',
    description: 'Buy with credit card or bank transfer. No crypto knowledge needed.',
  },
  {
    icon: '🪙',
    title: 'Stocks + Gold + Crypto',
    description: 'AAPL, TSLA, SPY, Gold, SOL — all in one portfolio on Solana.',
  },
];

const STEPS = [
  { num: '1', title: 'Sign In', desc: 'Email, Google, or Apple. Takes 10 seconds.' },
  { num: '2', title: 'Fund', desc: 'Credit card, bank, or crypto. Get USDC instantly.' },
  { num: '3', title: 'Trade', desc: 'Buy any stock with one tap. Instant settlement.' },
];

export default function LandingPage() {
  const { ready, authenticated, login } = useAuth();
  const [prices, setPrices] = useState<PriceMap>({});
  const featuredTokens = getFeaturedTokens();

  // Poll prices for featured stocks
  useEffect(() => {
    const stop = startPricePolling((p) => setPrices(p));
    return stop;
  }, []);

  return (
    <div className="min-h-screen">
      {/* ═══════ HERO ═══════ */}
      <section className="relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="container relative py-20 md:py-32 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse-green" />
            Live on Solana
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
            Trade Stocks.
            <br />
            <span className="text-primary">24/7.</span> On Chain.
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Buy and sell tokenized US stocks, ETFs, and gold on Solana.
            Instant settlement. Self-custody. No broker needed.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {authenticated ? (
              <>
                <Link href="/markets">
                  <Button variant="brand" size="xl">
                    Start Trading →
                  </Button>
                </Link>
                <FundAccountButton variant="brand-outline" size="xl" />
              </>
            ) : (
              <>
                <Button onClick={login} variant="brand" size="xl" disabled={!ready}>
                  Get Started — It&apos;s Free
                </Button>
                <Link href="/markets">
                  <Button variant="outline" size="xl">
                    Browse Markets
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Trusted tickers */}
          <div className="flex items-center justify-center gap-4 mt-10 text-muted-foreground text-sm">
            {['AAPL', 'TSLA', 'NVDA', 'SPY', 'AMZN', 'GLD'].map((t) => (
              <span key={t} className="font-mono opacity-60">
                {t}
              </span>
            ))}
            <span className="opacity-40">+ 60 more</span>
          </div>
        </div>
      </section>

      {/* ═══════ FEATURED STOCKS (Live Prices) ═══════ */}
      <section className="container py-12 md:py-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">Featured Stocks</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Live prices, updated every 10 seconds
            </p>
          </div>
          <Link
            href="/markets"
            className="text-primary text-sm font-medium hover:underline hidden md:block"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {featuredTokens.map((token) => {
            const priceData = prices[token.mint];
            return (
              <StockCard
                key={token.ticker}
                token={token}
                price={priceData?.price}
                change24h={priceData?.change24h}
              />
            );
          })}
        </div>

        <div className="mt-4 text-center md:hidden">
          <Link href="/markets" className="text-primary text-sm font-medium">
            View All Markets →
          </Link>
        </div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section className="bg-card border-y border-border py-16 md:py-24">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            Three Taps to Your First Stock
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {STEPS.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="font-semibold text-lg mb-1">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ FEATURES GRID ═══════ */}
      <section className="container py-16 md:py-24">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
          Why Trade On Chain?
        </h2>
        <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
          Everything you love about Robinhood, with the superpowers of blockchain.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="p-6 rounded-2xl border border-border bg-card hover:border-primary/20 transition-colors"
            >
              <span className="text-3xl mb-3 block">{feature.icon}</span>
              <h3 className="font-semibold text-lg mb-1">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════ CTA FOOTER ═══════ */}
      <section className="bg-gradient-to-b from-primary/5 to-transparent py-20">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to trade?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Join thousands of traders buying tokenized stocks on Solana.
            No minimum deposit. Start with as little as $1.
          </p>
          {authenticated ? (
            <Link href="/markets">
              <Button variant="brand" size="xl">
                Go to Markets →
              </Button>
            </Link>
          ) : (
            <Button
              onClick={login}
              variant="brand"
              size="xl"
              disabled={!ready}
            >
              Sign Up — Free
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="text-lg">📈</span>
            <span className="font-semibold text-foreground">ChainTrade</span>
            <span>· On-chain stocks</span>
          </div>
          <div className="flex gap-6">
            <Link href="/markets" className="hover:text-foreground transition-colors">
              Markets
            </Link>
            <a
              href="https://xstocks.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              xStocks
            </a>
            <a
              href="https://jup.ag"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Jupiter
            </a>
          </div>
          <p className="text-xs opacity-60">
            Not financial advice. Tokenized assets involve risk.
          </p>
        </div>
      </footer>
    </div>
  );
}
