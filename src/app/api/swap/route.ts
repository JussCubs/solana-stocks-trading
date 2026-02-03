/**
 * Swap API Route — Server-side Jupiter Ultra quote proxy
 * 
 * Why proxy? Keeps the JUP_API_KEY server-side and adds referral params.
 * The actual signing happens client-side via Privy embedded wallet.
 * 
 * POST /api/swap         → Get a quote (returns unsigned transaction)
 * POST /api/swap/execute → Execute a signed transaction via Jupiter
 */

import { NextRequest, NextResponse } from 'next/server';
import { getTokenByTicker } from '@/lib/token-registry';

const JUP_API_BASE = 'https://api.jup.ag';
const REFERRAL_ACCOUNT = process.env.JUP_REFERRAL_ACCOUNT || process.env.NEXT_PUBLIC_JUP_REFERRAL_ACCOUNT || '';
const REFERRAL_FEE_BPS = 50; // 0.5%
const JUP_API_KEY = process.env.JUP_API_KEY || '';

/**
 * POST /api/swap — Get a swap quote
 * Body: { inputTicker, outputTicker, amount, taker, swapMode? }
 *   - amount is in raw (smallest unit) for the input token
 *   - taker is the user's wallet address
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { inputTicker, outputTicker, amount, taker, swapMode } = body;

    if (!inputTicker || !outputTicker || !amount || !taker) {
      return NextResponse.json(
        { error: 'Missing required fields: inputTicker, outputTicker, amount, taker' },
        { status: 400 },
      );
    }

    const inputToken = getTokenByTicker(inputTicker);
    const outputToken = getTokenByTicker(outputTicker);

    if (!inputToken) {
      return NextResponse.json({ error: `Unknown input token: ${inputTicker}` }, { status: 400 });
    }
    if (!outputToken) {
      return NextResponse.json({ error: `Unknown output token: ${outputTicker}` }, { status: 400 });
    }

    // Build Jupiter Ultra API params
    const params = new URLSearchParams({
      inputMint: inputToken.mint,
      outputMint: outputToken.mint,
      amount: amount.toString(),
      taker,
    });

    if (swapMode === 'ExactOut') {
      params.append('swapMode', 'ExactOut');
    }

    // Dynamic slippage
    params.append('dynamicSlippage', 'true');
    params.append('maxSlippageBps', '300');

    if (REFERRAL_ACCOUNT) {
      params.append('referralAccount', REFERRAL_ACCOUNT);
      params.append('referralFee', REFERRAL_FEE_BPS.toString());
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (JUP_API_KEY) {
      headers['x-api-key'] = JUP_API_KEY;
    }

    const response = await fetch(
      `${JUP_API_BASE}/ultra/v1/order?${params.toString()}`,
      { method: 'GET', headers },
    );

    if (!response.ok) {
      let errorData: any = {};
      try { errorData = await response.json(); } catch {}
      return NextResponse.json(
        { error: errorData.errorMessage || errorData.message || `Jupiter quote failed: ${response.status}` },
        { status: response.status },
      );
    }

    const data = await response.json();

    if (!data.transaction || !data.requestId) {
      return NextResponse.json({ error: 'Invalid Jupiter response' }, { status: 502 });
    }

    return NextResponse.json({
      transaction: data.transaction,
      requestId: data.requestId,
      inputMint: data.inputMint,
      outputMint: data.outputMint,
      inAmount: data.inAmount,
      outAmount: data.outAmount,
      priceImpactPct: data.priceImpactPct || '0',
      feeBps: data.feeBps || REFERRAL_FEE_BPS,
    });
  } catch (error: any) {
    console.error('[API /swap] Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    );
  }
}
