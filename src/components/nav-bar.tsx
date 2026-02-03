'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { cn, shortenAddress } from '@/lib/utils';
import { useState } from 'react';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/markets', label: 'Markets', icon: '📊' },
  { href: '/portfolio', label: 'Portfolio', icon: '💼' },
];

export default function NavBar() {
  const pathname = usePathname();
  const { ready, authenticated, login, logout, user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const walletAddress = user?.wallet?.address;

  return (
    <>
      {/* ── Desktop / Top Nav ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container flex h-14 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl">📈</span>
              <span className="text-lg font-bold tracking-tight">
                Chain<span className="text-primary">Trade</span>
              </span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname === item.href
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Auth button */}
          <div className="flex items-center gap-2">
            {!ready ? (
              <div className="h-9 w-24 rounded-lg bg-muted animate-pulse" />
            ) : authenticated ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-accent transition-colors text-sm"
                >
                  <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse-green" />
                  <span className="hidden sm:inline font-mono text-xs">
                    {walletAddress ? shortenAddress(walletAddress) : 'Connected'}
                  </span>
                  <svg className="w-4 h-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>

                {/* Dropdown menu */}
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-border bg-popover shadow-xl z-50 py-1">
                      <Link
                        href="/portfolio"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent transition-colors"
                        onClick={() => setMenuOpen(false)}
                      >
                        💼 Portfolio
                      </Link>
                      {walletAddress && (
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(walletAddress);
                            setMenuOpen(false);
                          }}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent transition-colors w-full text-left"
                        >
                          📋 Copy Address
                        </button>
                      )}
                      <div className="border-t border-border my-1" />
                      <button
                        onClick={() => {
                          logout();
                          setMenuOpen(false);
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent transition-colors w-full text-left text-destructive"
                      >
                        🚪 Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Button onClick={login} variant="brand" size="sm">
                Get Started
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* ── Mobile Bottom Tab Bar ────────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-xl safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 flex-1 py-1 tap-target',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
          {/* Search button — links to markets with search focus */}
          <Link
            href="/markets"
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 flex-1 py-1 tap-target',
              pathname?.startsWith('/trade') ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            <span className="text-xl">🔍</span>
            <span className="text-[10px] font-medium">Search</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
