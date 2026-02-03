/**
 * Coinbase Onramp API Route
 * Adapted from refinORE's coinbaseOnrampRoutes.ts
 * Creates a Coinbase Onramp session for buying USDC on Solana
 */

import { NextRequest, NextResponse } from 'next/server';

const CDP_API_KEY_NAME = process.env.CDP_API_KEY_NAME || '';
const CDP_API_KEY_PRIVATE_KEY = process.env.CDP_API_KEY_PRIVATE_KEY || '';

export async function POST(req: NextRequest) {
  try {
    const { destinationAddress, amount, country = 'US', redirectUrl } = await req.json();

    if (!destinationAddress) {
      return NextResponse.json({ error: 'destinationAddress is required' }, { status: 400 });
    }

    // Validate Solana address format
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(destinationAddress)) {
      return NextResponse.json({ error: 'Invalid Solana wallet address' }, { status: 400 });
    }

    if (!CDP_API_KEY_NAME || !CDP_API_KEY_PRIVATE_KEY) {
      return NextResponse.json(
        { error: 'Coinbase Onramp is not configured. Please set CDP credentials.' },
        { status: 500 }
      );
    }

    // Build request body
    const requestBody: Record<string, any> = {
      purchaseCurrency: 'USDC',
      destinationNetwork: 'solana',
      destinationAddress,
      paymentCurrency: 'USD',
    };

    if (amount && amount > 0) {
      requestBody.paymentAmount = amount.toString();
      requestBody.paymentMethod = 'CARD';
      requestBody.country = country;
    }

    if (redirectUrl) {
      requestBody.redirectUrl = redirectUrl;
    }

    // Generate JWT for CDP API
    // In production, use @coinbase/cdp-sdk's generateJwt
    // For now, we'll use a simplified version
    let jwt: string;
    try {
      const { generateJwt } = await import('@coinbase/cdp-sdk/auth');
      
      let apiKeySecret = CDP_API_KEY_PRIVATE_KEY.trim();
      apiKeySecret = apiKeySecret.replace(/^["']|["']$/g, '');
      apiKeySecret = apiKeySecret.replace(/\\n/g, '\n');

      jwt = await generateJwt({
        apiKeyId: CDP_API_KEY_NAME,
        apiKeySecret,
        requestMethod: 'POST',
        requestHost: 'api.cdp.coinbase.com',
        requestPath: '/platform/v2/onramp/sessions',
        expiresIn: 120,
      });
    } catch (error: any) {
      console.error('Failed to generate CDP JWT:', error.message);
      return NextResponse.json(
        { error: 'Failed to authenticate with Coinbase' },
        { status: 500 }
      );
    }

    // Call Coinbase API
    const response = await fetch('https://api.cdp.coinbase.com/platform/v2/onramp/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwt}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      let errorText = '';
      try {
        errorText = await response.text();
      } catch (e) {}
      console.error('Coinbase Onramp API error:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to create onramp session' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      onrampUrl: data.session?.onrampUrl,
      quote: data.quote || null,
    });
  } catch (error: any) {
    console.error('Coinbase onramp error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create onramp session' },
      { status: 500 }
    );
  }
}
