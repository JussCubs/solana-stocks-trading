'use client';

import Link from 'next/link';
import { cn, formatCurrency, formatPercent } from '@/lib/utils';
import type { TokenInfo } from '@/lib/token-registry';

interface StockCardProps {
  token: TokenInfo;
  price?: number;
  change24h?: number;
  compact?: boolean;
}

/** Fallback logo with ticker initials */
function TokenLogo({ token, size = 40 }: { token: TokenInfo; size?: number }) {
  return (
    <div
      className="rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0"
      style={{ width: size, height: size }}
    >
      {token.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={token.logoUrl}
          alt={token.ticker}
          width={size}
          height={size}
          className="rounded-full object-cover"
          onError={(e) => {
            // On error, hide the image and show initials
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : null}
      <span
        className="text-xs font-bold text-muted-foreground absolute"
        style={{ fontSize: size * 0.3 }}
      >
        {token.ticker.slice(0, 2)}
      </span>
    </div>
  );
}

export default function StockCard({ token, price, change24h, compact }: StockCardProps) {
  const isPositive = (change24h ?? 0) >= 0;

  if (compact) {
    return (
      <Link
        href={`/trade/${token.ticker}`}
        className="flex items-center gap-3 px-3 py-3 rounded-xl bg-card border border-border hover:border-primary/30 hover:bg-accent/50 transition-all tap-target"
      >
        <TokenLogo token={token} size={36} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm">{token.ticker}</span>
            <span className="text-sm font-mono">
              {price ? formatCurrency(price) : '—'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground truncate mr-2">
              {token.name}
            </span>
            {change24h !== undefined && (
              <span
                className={cn(
                  'text-xs font-medium',
                  isPositive ? 'text-brand-green' : 'text-brand-red',
                )}
              >
                {formatPercent(change24h)}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/trade/${token.ticker}`}
      className="group flex flex-col p-4 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 tap-target"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <TokenLogo token={token} size={44} />
        {change24h !== undefined && (
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-xs font-semibold',
              isPositive
                ? 'bg-brand-green/10 text-brand-green'
                : 'bg-brand-red/10 text-brand-red',
            )}
          >
            {formatPercent(change24h)}
          </span>
        )}
      </div>

      {/* Ticker + Name */}
      <div className="mb-2">
        <h3 className="text-base font-bold">{token.ticker}</h3>
        <p className="text-xs text-muted-foreground truncate">{token.name}</p>
      </div>

      {/* Price */}
      <div className="mt-auto">
        <span className="text-lg font-bold font-mono">
          {price ? formatCurrency(price) : '—'}
        </span>
      </div>

      {/* Hover hint */}
      <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-primary font-medium">Trade →</span>
      </div>
    </Link>
  );
}

export { TokenLogo };
