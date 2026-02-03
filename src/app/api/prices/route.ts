/**
 * Price API Route — proxies Jupiter Price API
 * Provides server-side caching to reduce client-side API calls
 */

import { NextRequest, NextResponse } from 'next/server';
import { TOKEN_REGISTRY } from '@/lib/token-registry';

const JUP_PRICE_API = 'https://api.jup.ag/price/v2';

// Simple in-memory cache
let priceCache: Record<string, any> = {};
let lastFetch = 0;
const CACHE_TTL = 10_000; // 10 seconds

export async function GET(req: NextRequest) {
  const now = Date.now();

  // Return cached if fresh
  if (now - lastFetch < CACHE_TTL && Object.keys(priceCache).length > 0) {
    return NextResponse.json({ prices: priceCache, cached: true });
  }

  try {
    const tokens = Object.values(TOKEN_REGISTRY).filter(t => t.isActive);
    const mints = tokens.map(t => t.mint);

    // Batch into groups of 80
    const allPrices: Record<string, any> = {};
    for (let i = 0; i < mints.length; i += 80) {
      const batch = mints.slice(i, i + 80);
      const ids = batch.join(',');

      const response = await fetch(`${JUP_PRICE_API}?ids=${ids}`);
      if (!response.ok) continue;

      const data = await response.json();

      for (const token of tokens) {
        const priceData = data.data?.[token.mint];
        if (priceData) {
          allPrices[token.ticker] = {
            price: parseFloat(priceData.price),
            mint: token.mint,
          };
        }
      }
    }

    priceCache = allPrices;
    lastFetch = now;

    return NextResponse.json({ prices: allPrices, cached: false });
  } catch (error: any) {
    console.error('Price fetch error:', error);
    // Return stale cache if available
    if (Object.keys(priceCache).length > 0) {
      return NextResponse.json({ prices: priceCache, cached: true, stale: true });
    }
    return NextResponse.json({ error: 'Failed to fetch prices' }, { status: 500 });
  }
}
