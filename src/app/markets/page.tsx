'use client';

import { useEffect, useState, useMemo } from 'react';
import StockCard from '@/components/stock-card';
import {
  getAllTokens,
  getTokensBySector,
  SECTOR_INFO,
  type Sector,
  type TokenInfo,
} from '@/lib/token-registry';
import { startPricePolling, type PriceMap } from '@/lib/price-service';
import { cn } from '@/lib/utils';

type FilterTab = 'all' | Sector;

const TABS: { key: FilterTab; label: string; emoji?: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'tech', label: 'Tech', emoji: '🖥' },
  { key: 'finance', label: 'Finance', emoji: '💰' },
  { key: 'healthcare', label: 'Health', emoji: '🏥' },
  { key: 'industrial', label: 'Industrial', emoji: '🏭' },
  { key: 'etf', label: 'ETFs', emoji: '📊' },
  { key: 'commodity', label: 'Gold', emoji: '🪙' },
  { key: 'meme', label: 'Popular', emoji: '🎮' },
  { key: 'crypto', label: 'Crypto', emoji: '🔗' },
];

type SortKey = 'name' | 'price' | 'change' | 'ticker';

export default function MarketsPage() {
  const [prices, setPrices] = useState<PriceMap>({});
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortKey>('ticker');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Poll prices
  useEffect(() => {
    const stop = startPricePolling((p) => setPrices(p));
    return stop;
  }, []);

  // Get tokens based on active filter
  const filteredTokens = useMemo(() => {
    let tokens: TokenInfo[];
    if (activeTab === 'all') {
      tokens = getAllTokens();
    } else {
      tokens = getTokensBySector(activeTab);
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      tokens = tokens.filter(
        (t) =>
          t.ticker.toLowerCase().includes(q) ||
          t.name.toLowerCase().includes(q) ||
          t.xTicker.toLowerCase().includes(q),
      );
    }

    // Sort
    tokens.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'ticker':
          cmp = a.ticker.localeCompare(b.ticker);
          break;
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'price': {
          const pa = prices[a.mint]?.price ?? 0;
          const pb = prices[b.mint]?.price ?? 0;
          cmp = pa - pb;
          break;
        }
        case 'change': {
          const ca = prices[a.mint]?.change24h ?? 0;
          const cb = prices[b.mint]?.change24h ?? 0;
          cmp = ca - cb;
          break;
        }
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return tokens;
  }, [activeTab, search, sortBy, sortDir, prices]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir(key === 'price' ? 'desc' : 'asc');
    }
  };

  const tokenCount = filteredTokens.length;

  return (
    <div className="container py-6 md:py-10">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Markets</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Browse {tokenCount} tokenized stocks, ETFs, and commodities
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <input
          type="text"
          placeholder="Search stocks, ETFs, commodities…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        )}
      </div>

      {/* Category Tabs (horizontal scroll on mobile) */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-3 -mx-1 px-1 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all shrink-0 tap-target',
              activeTab === tab.key
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-accent',
            )}
          >
            {tab.emoji && <span className="text-xs">{tab.emoji}</span>}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Controls bar */}
      <div className="flex items-center justify-between mb-4">
        {/* Sort buttons */}
        <div className="flex items-center gap-1 text-xs">
          <span className="text-muted-foreground mr-1">Sort:</span>
          {(['ticker', 'name', 'price'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => toggleSort(key)}
              className={cn(
                'px-2 py-1 rounded-md transition-colors capitalize',
                sortBy === key
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {key}
              {sortBy === key && (
                <span className="ml-0.5">{sortDir === 'asc' ? '↑' : '↓'}</span>
              )}
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-0.5">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-1.5 rounded-md transition-colors',
              viewMode === 'grid' ? 'bg-background shadow-sm' : 'text-muted-foreground',
            )}
            title="Grid view"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
              <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'p-1.5 rounded-md transition-colors',
              viewMode === 'list' ? 'bg-background shadow-sm' : 'text-muted-foreground',
            )}
            title="List view"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
              <path
                fillRule="evenodd"
                d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Token grid / list */}
      {filteredTokens.length === 0 ? (
        <div className="text-center py-20">
          <span className="text-4xl mb-4 block">🔍</span>
          <p className="text-muted-foreground">
            No assets match &quot;{search}&quot;
          </p>
          <button
            onClick={() => {
              setSearch('');
              setActiveTab('all');
            }}
            className="text-primary text-sm mt-2 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filteredTokens.map((token) => {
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
      ) : (
        <div className="flex flex-col gap-1">
          {filteredTokens.map((token) => {
            const priceData = prices[token.mint];
            return (
              <StockCard
                key={token.ticker}
                token={token}
                price={priceData?.price}
                change24h={priceData?.change24h}
                compact
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
