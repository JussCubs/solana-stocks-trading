import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import PrivyProviderWrapper from '@/providers/privy-provider';
import NavBar from '@/components/nav-bar';
import { Toaster } from 'react-hot-toast';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
});
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
});

export const metadata: Metadata = {
  title: 'ChainTrade — Trade Stocks 24/7 On Chain',
  description:
    'Buy and sell tokenized US stocks, ETFs, and gold on Solana. 24/7 trading, instant settlement, no broker needed. The Robinhood of on-chain stocks.',
  keywords: [
    'tokenized stocks',
    'on-chain stocks',
    'solana stocks',
    'xStocks',
    'DeFi trading',
    'crypto stocks',
    'gold on-chain',
    '24/7 trading',
  ],
  openGraph: {
    title: 'ChainTrade — Trade Stocks 24/7 On Chain',
    description:
      'Buy and sell tokenized US stocks, ETFs, and gold on Solana. Instant settlement, self-custody.',
    type: 'website',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://chaintrade.app',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ChainTrade — On-Chain Stocks',
    description:
      'Trade AAPL, TSLA, NVDA, SPY, Gold — 24/7 on Solana. No broker. Self-custody.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0a0a0a',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        <PrivyProviderWrapper>
          <NavBar />
          <main className="pb-20 md:pb-0">{children}</main>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: 'hsl(0 0% 7%)',
                color: 'hsl(0 0% 95%)',
                border: '1px solid hsl(0 0% 18%)',
              },
            }}
          />
        </PrivyProviderWrapper>
      </body>
    </html>
  );
}
