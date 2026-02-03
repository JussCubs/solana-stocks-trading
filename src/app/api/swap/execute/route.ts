/**
 * POST /api/swap/execute — Execute a signed swap transaction
 * Body: { signedTransaction (base64), requestId }
 * 
 * This proxies to Jupiter Ultra /execute endpoint.
 * The client signs the transaction with Privy, then sends the signed tx here.
 */

import { NextRequest, NextResponse } from 'next/server';

const JUP_API_BASE = 'https://api.jup.ag';
const JUP_API_KEY = process.env.JUP_API_KEY || '';

export async function POST(req: NextRequest) {
  try {
    const { signedTransaction, requestId } = await req.json();

    if (!signedTransaction || !requestId) {
      return NextResponse.json(
        { error: 'Missing signedTransaction or requestId' },
        { status: 400 },
      );
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (JUP_API_KEY) {
      headers['x-api-key'] = JUP_API_KEY;
    }

    const response = await fetch(`${JUP_API_BASE}/ultra/v1/execute`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ signedTransaction, requestId }),
    });

    if (!response.ok) {
      let errorData: any = {};
      try { errorData = await response.json(); } catch {}
      return NextResponse.json(
        { error: errorData.errorMessage || errorData.message || `Execute failed: ${response.status}` },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: data.status === 'Success',
      signature: data.signature,
      status: data.status,
      inputAmount: data.totalInputAmount,
      outputAmount: data.totalOutputAmount,
    });
  } catch (error: any) {
    console.error('[API /swap/execute] Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 },
    );
  }
}
