/**
 * PriceService — Jupiter Price API v2 integration
 * Free, no API key required. Returns USD prices for any Solana token by mint address.
 *
 * Docs: https://station.jup.ag/docs/apis/price-api-v2
 */

import { getAllTokens, getTokenByMint, getTokenByTicker, type TokenInfo } from './token-registry';

const JUP_PRICE_API = 'https://api.jup.ag/price/v2';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface TokenPrice {
  mint: string;
  ticker: string;
  name: string;
  price: number;          // USD price
  change24h?: number;     // 24h % change (computed from extraInfo if available)
  confidence?: string;    // "high" | "medium" | "low"
  lastUpdated: number;    // Unix timestamp (ms)
}

export interface PriceMap {
  [mint: string]: TokenPrice;
}

// ─── In-memory cache ────────────────────────────────────────────────────────

let priceCache: PriceMap = {};
let lastFetchTime = 0;
const CACHE_TTL_MS = 10_000; // 10 seconds

// ─── Core fetch function ────────────────────────────────────────────────────

/**
 * Fetch USD prices for a list of mint addresses from Jupiter Price API v2.
 * The API accepts up to ~100 mints per call.
 */
export async function fetchPrices(mints: string[]): Promise<PriceMap> {
  if (mints.length === 0) return {};

  // Jupiter Price API v2 accepts comma-separated mint IDs
  const ids = mints.join(',');
  const url = `${JUP_PRICE_API}?ids=${ids}&showExtraInfo=true`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    // Revalidate every 10s in Next.js
    next: { revalidate: 10 },
  });

  if (!response.ok) {
    throw new Error(`Jupiter Price API error: ${response.status}`);
  }

  const json = await response.json();
  const data = json.data as Record<string, any>;

  const result: PriceMap = {};

  for (const [mint, priceData] of Object.entries(data)) {
    if (!priceData || !priceData.price) continue;

    const tokenInfo = getTokenByMint(mint);
    const price = parseFloat(priceData.price);

    // Try to extract 24h change from extraInfo
    let change24h: number | undefined;
    if (priceData.extraInfo?.lastSwappedPrice?.lastJupiterBuyPrice) {
      // Compare current price with historical if available
      // Jupiter doesn't directly provide 24h change, we'll compute from cached data
    }

    result[mint] = {
      mint,
      ticker: tokenInfo?.ticker || mint.slice(0, 6),
      name: tokenInfo?.name || 'Unknown',
      price,
      change24h,
      confidence: priceData.extraInfo?.confidenceLevel,
      lastUpdated: Date.now(),
    };
  }

  return result;
}

// ─── Batch fetch all registered tokens ──────────────────────────────────────

/**
 * Fetch prices for ALL tokens in the registry.
 * Results are cached for 10 seconds.
 */
export async function fetchAllPrices(): Promise<PriceMap> {
  const now = Date.now();
  if (now - lastFetchTime < CACHE_TTL_MS && Object.keys(priceCache).length > 0) {
    return priceCache;
  }

  const tokens = getAllTokens();
  const mints = tokens.map(t => t.mint);

  // Jupiter Price API handles ~100 tokens per call — batch if needed
  const batchSize = 100;
  const results: PriceMap = {};

  for (let i = 0; i < mints.length; i += batchSize) {
    const batch = mints.slice(i, i + batchSize);
    const batchPrices = await fetchPrices(batch);
    Object.assign(results, batchPrices);
  }

  priceCache = results;
  lastFetchTime = now;

  return results;
}

// ─── Single token price ─────────────────────────────────────────────────────

/**
 * Get the current price for a single token by ticker.
 * Uses the cache first, fetches fresh if stale.
 */
export async function getPrice(ticker: string): Promise<number | null> {
  const token = getTokenByTicker(ticker);
  if (!token) return null;

  // Check cache first
  const cached = priceCache[token.mint];
  if (cached && Date.now() - cached.lastUpdated < CACHE_TTL_MS) {
    return cached.price;
  }

  // Fetch fresh
  const prices = await fetchPrices([token.mint]);
  const priceData = prices[token.mint];
  if (priceData) {
    priceCache[token.mint] = priceData;
    return priceData.price;
  }

  return null;
}

/**
 * Get prices for a list of tickers. Returns a map of ticker → price.
 */
export async function getPricesByTickers(
  tickers: string[],
): Promise<Record<string, number>> {
  const mints: string[] = [];
  const tickerToMint: Record<string, string> = {};

  for (const ticker of tickers) {
    const token = getTokenByTicker(ticker);
    if (token) {
      mints.push(token.mint);
      tickerToMint[ticker] = token.mint;
    }
  }

  const prices = await fetchPrices(mints);
  const result: Record<string, number> = {};

  for (const [ticker, mint] of Object.entries(tickerToMint)) {
    const p = prices[mint];
    if (p) {
      result[ticker] = p.price;
    }
  }

  return result;
}

// ─── React hook helper ──────────────────────────────────────────────────────

/**
 * Returns a function that can be used in a useEffect to poll prices.
 * Call this from a React component to set up a 10-second poll loop.
 *
 * Usage in a component:
 * ```tsx
 * const [prices, setPrices] = useState<PriceMap>({});
 * useEffect(() => {
 *   const stop = startPricePolling((p) => setPrices(p));
 *   return stop;
 * }, []);
 * ```
 */
export function startPricePolling(
  onPrices: (prices: PriceMap) => void,
  intervalMs = 10_000,
): () => void {
  let running = true;
  let lastErrorLog = 0;

  const poll = async () => {
    if (!running) return;
    try {
      const prices = await fetchAllPrices();
      if (running) onPrices(prices);
    } catch (err) {
      // Only log once per minute to avoid console spam when API is unreachable
      const now = Date.now();
      if (now - lastErrorLog > 60_000) {
        console.warn('[PriceService] Price fetch failed (will retry):', (err as Error).message);
        lastErrorLog = now;
      }
    }
  };

  // Initial fetch
  poll();

  // Set up interval
  const interval = setInterval(poll, intervalMs);

  // Return cleanup function
  return () => {
    running = false;
    clearInterval(interval);
  };
}

// ─── Formatting helpers ─────────────────────────────────────────────────────

/** Format a price for display — handles large and small values */
export function formatTokenPrice(price: number): string {
  if (price >= 1000) {
    return price.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  if (price >= 1) {
    return price.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    });
  }
  // Very small prices (sub-dollar tokens)
  return price.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}
