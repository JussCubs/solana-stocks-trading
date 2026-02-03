/**
 * SwapService — Client-side Jupiter Ultra API integration
 * Adapted from refinORE SwapService.ts for on-chain stock trading.
 * Handles quotes and transaction signing via Privy embedded wallets.
 */

import { TOKEN_REGISTRY, getTokenByTicker, getTokenByMint, type TokenInfo } from './token-registry';

// ─── Constants ──────────────────────────────────────────────────────────────

const JUP_API_BASE = 'https://api.jup.ag';
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const SOL_MINT = 'So11111111111111111111111111111111111111112';

// Referral fee — 0.5% on every trade
const REFERRAL_ACCOUNT = process.env.NEXT_PUBLIC_JUP_REFERRAL_ACCOUNT || '';
const REFERRAL_FEE_BPS = 50;

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SwapQuote {
  transaction: string;      // Base64-encoded transaction
  requestId: string;
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct: string;
  feeBps: number;
  // Computed display values
  inputToken?: TokenInfo;
  outputToken?: TokenInfo;
  inputAmountDisplay?: number;
  outputAmountDisplay?: number;
}

export interface SwapResult {
  success: boolean;
  signature?: string;
  inputAmount?: string;
  outputAmount?: string;
  error?: string;
}

// ─── Amount Conversion Helpers ──────────────────────────────────────────────

/** Convert a human-readable amount to raw units (lamports/smallest unit) */
export function toRawAmount(amount: number, decimals: number): string {
  return Math.floor(amount * Math.pow(10, decimals)).toString();
}

/** Convert raw units back to a human-readable number */
export function fromRawAmount(raw: string, decimals: number): number {
  return parseInt(raw) / Math.pow(10, decimals);
}

/** Shorthand: convert USD amount to USDC raw (6 decimals) */
export function usdToRawUsdc(usdAmount: number): string {
  return toRawAmount(usdAmount, 6);
}

/** Shorthand: raw USDC → display dollars */
export function rawUsdcToDisplay(raw: string): number {
  return fromRawAmount(raw, 6);
}

// ─── Quote ──────────────────────────────────────────────────────────────────

/**
 * Get a swap quote from Jupiter Ultra API.
 * Works with ANY SPL token mint, so it supports all xStocks, gold, crypto, etc.
 */
export async function getSwapQuote(
  inputMint: string,
  outputMint: string,
  amount: string,
  taker: string,
  swapMode: 'ExactIn' | 'ExactOut' = 'ExactIn',
): Promise<SwapQuote> {
  const params = new URLSearchParams({
    inputMint,
    outputMint,
    amount,
    taker,
  });

  if (swapMode === 'ExactOut') {
    params.append('swapMode', 'ExactOut');
  }

  // Dynamic slippage for better execution
  params.append('dynamicSlippage', 'true');
  params.append('maxSlippageBps', '300');

  if (REFERRAL_ACCOUNT) {
    params.append('referralAccount', REFERRAL_ACCOUNT);
    params.append('referralFee', REFERRAL_FEE_BPS.toString());
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const jupApiKey = process.env.NEXT_PUBLIC_JUP_API_KEY;
  if (jupApiKey) {
    headers['x-api-key'] = jupApiKey;
  }

  const response = await fetch(
    `${JUP_API_BASE}/ultra/v1/order?${params.toString()}`,
    { method: 'GET', headers },
  );

  if (!response.ok) {
    let errorData: any = {};
    try {
      errorData = await response.json();
    } catch {}
    throw new Error(
      errorData.errorMessage ||
      errorData.message ||
      `Failed to get swap quote: ${response.status} ${response.statusText}`,
    );
  }

  const data = await response.json();

  if (!data.transaction || !data.requestId) {
    throw new Error('Invalid swap quote: missing transaction or requestId');
  }

  // Resolve token info for display
  const inputToken = getTokenByMint(inputMint);
  const outputToken = getTokenByMint(outputMint);

  return {
    transaction: data.transaction,
    requestId: data.requestId,
    inputMint: data.inputMint,
    outputMint: data.outputMint,
    inAmount: data.inAmount,
    outAmount: data.outAmount,
    priceImpactPct: data.priceImpactPct || '0',
    feeBps: data.feeBps || REFERRAL_FEE_BPS,
    inputToken,
    outputToken,
    inputAmountDisplay: inputToken
      ? fromRawAmount(data.inAmount, inputToken.decimals)
      : undefined,
    outputAmountDisplay: outputToken
      ? fromRawAmount(data.outAmount, outputToken.decimals)
      : undefined,
  };
}

// ─── Convenience: Buy / Sell stock ──────────────────────────────────────────

/**
 * Get a quote to BUY a stock with USDC.
 * @param ticker  Stock ticker (e.g. "AAPL")
 * @param usdAmount  Dollar amount to spend
 * @param taker  User's Solana wallet address
 */
export async function getBuyQuote(
  ticker: string,
  usdAmount: number,
  taker: string,
): Promise<SwapQuote> {
  const token = getTokenByTicker(ticker);
  if (!token) throw new Error(`Unknown token: ${ticker}`);

  const rawUsdc = usdToRawUsdc(usdAmount);
  return getSwapQuote(USDC_MINT, token.mint, rawUsdc, taker, 'ExactIn');
}

/**
 * Get a quote to SELL a stock for USDC.
 * @param ticker  Stock ticker (e.g. "AAPL")
 * @param tokenAmount  Number of xStock tokens to sell
 * @param taker  User's Solana wallet address
 */
export async function getSellQuote(
  ticker: string,
  tokenAmount: number,
  taker: string,
): Promise<SwapQuote> {
  const token = getTokenByTicker(ticker);
  if (!token) throw new Error(`Unknown token: ${ticker}`);

  const rawAmount = toRawAmount(tokenAmount, token.decimals);
  return getSwapQuote(token.mint, USDC_MINT, rawAmount, taker, 'ExactIn');
}

// ─── Execute (via Jupiter /execute endpoint) ────────────────────────────────

/**
 * Execute a signed swap transaction via Jupiter Ultra's /execute endpoint.
 * The caller is responsible for signing the transaction (via Privy).
 *
 * @param signedTransaction  Base64-encoded signed transaction
 * @param requestId  The requestId from the original quote
 */
export async function executeSwap(
  signedTransaction: string,
  requestId: string,
): Promise<SwapResult> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const jupApiKey = process.env.NEXT_PUBLIC_JUP_API_KEY;
    if (jupApiKey) {
      headers['x-api-key'] = jupApiKey;
    }

    const response = await fetch(`${JUP_API_BASE}/ultra/v1/execute`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ signedTransaction, requestId }),
    });

    if (!response.ok) {
      let errorData: any = {};
      try {
        errorData = await response.json();
      } catch {}
      throw new Error(
        errorData.errorMessage ||
        errorData.message ||
        `Swap execution failed: ${response.status}`,
      );
    }

    const data = await response.json();

    return {
      success: data.status === 'Success',
      signature: data.signature,
      inputAmount: data.totalInputAmount,
      outputAmount: data.totalOutputAmount,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error?.message || 'Unknown swap execution error',
    };
  }
}

// ─── Full buy/sell flow (quote → sign → execute) ───────────────────────────

/**
 * Full buy flow: get quote → sign with Privy wallet → execute on Jupiter.
 *
 * @param ticker  Stock ticker
 * @param usdAmount  Dollar amount
 * @param walletAddress  User's wallet
 * @param signTransaction  Privy signTransaction function from useSolanaWallets
 */
export async function buyStock(
  ticker: string,
  usdAmount: number,
  walletAddress: string,
  signTransaction: (transaction: string) => Promise<string>,
): Promise<SwapResult> {
  // 1. Get quote
  const quote = await getBuyQuote(ticker, usdAmount, walletAddress);

  // 2. Sign transaction via Privy embedded wallet
  const signedTx = await signTransaction(quote.transaction);

  // 3. Execute on Jupiter
  return executeSwap(signedTx, quote.requestId);
}

/**
 * Full sell flow: get quote → sign with Privy wallet → execute on Jupiter.
 */
export async function sellStock(
  ticker: string,
  tokenAmount: number,
  walletAddress: string,
  signTransaction: (transaction: string) => Promise<string>,
): Promise<SwapResult> {
  const quote = await getSellQuote(ticker, tokenAmount, walletAddress);
  const signedTx = await signTransaction(quote.transaction);
  return executeSwap(signedTx, quote.requestId);
}
