'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useWallets as useSolanaWallets, useSignTransaction } from '@privy-io/react-auth/solana';
import { cn, formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { TokenLogo } from '@/components/stock-card';
import {
  getBuyQuote,
  getSellQuote,
  executeSwap,
  type SwapQuote,
} from '@/lib/swap-service';
import type { TokenInfo } from '@/lib/token-registry';
import toast from 'react-hot-toast';

interface BuySellModalProps {
  token: TokenInfo;
  price: number;
  mode: 'buy' | 'sell';
  userBalance?: number; // Current token balance (for sell)
  onClose: () => void;
  onSuccess?: () => void;
}

const PRESET_AMOUNTS = [10, 25, 50, 100, 250, 500];

export default function BuySellModal({
  token,
  price,
  mode: initialMode,
  userBalance = 0,
  onClose,
  onSuccess,
}: BuySellModalProps) {
  const { user } = useAuth();
  const { wallets } = useSolanaWallets();
  const [mode, setMode] = useState<'buy' | 'sell'>(initialMode);
  const [amount, setAmount] = useState('');
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'input' | 'preview' | 'success'>('input');
  const [txSignature, setTxSignature] = useState('');

  const walletAddress = user?.wallet?.address;
  const numericAmount = parseFloat(amount) || 0;

  // Calculate estimated shares (buy) or USD value (sell)
  const estimatedShares = mode === 'buy' && price > 0 ? numericAmount / price : 0;
  const estimatedUsd = mode === 'sell' ? numericAmount * price : 0;

  // Fetch quote when amount changes (debounced)
  useEffect(() => {
    if (!walletAddress || numericAmount <= 0) {
      setQuote(null);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const q =
          mode === 'buy'
            ? await getBuyQuote(token.ticker, numericAmount, walletAddress)
            : await getSellQuote(token.ticker, numericAmount, walletAddress);
        setQuote(q);
      } catch (err: any) {
        setError(err.message || 'Failed to get quote');
        setQuote(null);
      } finally {
        setLoading(false);
      }
    }, 600);

    return () => clearTimeout(timeout);
  }, [amount, mode, token.ticker, walletAddress, numericAmount]);

  const { signTransaction } = useSignTransaction();

  const handleExecute = async () => {
    if (!quote || !walletAddress || !wallets.length) return;

    setExecuting(true);
    setError('');

    try {
      // Get the embedded wallet
      const wallet = wallets[0];

      // Sign the transaction using Privy's useSignTransaction hook
      const txBytes = Buffer.from(quote.transaction, 'base64');
      const signedResult = await signTransaction({
        transaction: txBytes,
        wallet: wallet,
        options: { uiOptions: { showWalletUIs: false } },
      });

      // Extract signed transaction bytes
      let signedTxBytes: Uint8Array;
      if (signedResult && typeof signedResult === 'object' && 'signedTransaction' in signedResult) {
        signedTxBytes = (signedResult as any).signedTransaction as Uint8Array;
      } else if (signedResult && (signedResult as any) instanceof Uint8Array) {
        signedTxBytes = signedResult as any;
      } else {
        throw new Error('Unexpected signed transaction format');
      }

      const signedTxBase64 = Buffer.from(signedTxBytes).toString('base64');

      // Execute on Jupiter
      const result = await executeSwap(signedTxBase64, quote.requestId);

      if (result.success) {
        setTxSignature(result.signature || '');
        setStep('success');
        toast.success(
          `${mode === 'buy' ? 'Bought' : 'Sold'} ${token.ticker} successfully!`,
        );
        onSuccess?.();
      } else {
        throw new Error(result.error || 'Transaction failed');
      }
    } catch (err: any) {
      setError(err.message || 'Transaction failed');
      toast.error(err.message || 'Transaction failed');
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full md:max-w-md bg-card border border-border rounded-t-3xl md:rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <TokenLogo token={token} size={36} />
            <div>
              <h2 className="font-bold text-lg">{token.ticker}</h2>
              <p className="text-xs text-muted-foreground">{token.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition-colors"
          >
            ✕
          </button>
        </div>

        {step === 'success' ? (
          /* ── Success ──────────────────────────────────────────────────── */
          <div className="p-6 text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h3 className="text-xl font-bold mb-2">
              {mode === 'buy' ? 'Purchase Complete!' : 'Sale Complete!'}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {mode === 'buy'
                ? `You bought ${token.ticker} for ${formatCurrency(numericAmount)}`
                : `You sold ${numericAmount} ${token.ticker}`}
            </p>
            {txSignature && (
              <a
                href={`https://solscan.io/tx/${txSignature}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline"
              >
                View on Solscan →
              </a>
            )}
            <Button
              onClick={onClose}
              variant="brand"
              size="lg"
              className="w-full mt-6"
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            {/* ── Buy/Sell Toggle ──────────────────────────────────────── */}
            <div className="flex p-1 m-4 rounded-xl bg-secondary">
              <button
                onClick={() => {
                  setMode('buy');
                  setAmount('');
                  setQuote(null);
                }}
                className={cn(
                  'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all',
                  mode === 'buy'
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                Buy
              </button>
              <button
                onClick={() => {
                  setMode('sell');
                  setAmount('');
                  setQuote(null);
                }}
                className={cn(
                  'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all',
                  mode === 'sell'
                    ? 'bg-brand-red text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                Sell
              </button>
            </div>

            {/* ── Amount Input ──────────────────────────────────────────── */}
            <div className="px-4 pb-4">
              <label className="text-xs text-muted-foreground mb-1 block">
                {mode === 'buy' ? 'Amount (USD)' : `Amount (${token.ticker})`}
              </label>
              <div className="relative">
                {mode === 'buy' && (
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                    $
                  </span>
                )}
                <input
                  type="number"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className={cn(
                    'w-full py-4 bg-secondary rounded-xl text-3xl font-bold text-center focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all',
                    mode === 'buy' ? 'pl-10' : '',
                  )}
                  autoFocus
                />
              </div>

              {/* Estimated conversion */}
              <p className="text-center text-sm text-muted-foreground mt-2">
                {mode === 'buy'
                  ? `≈ ${estimatedShares.toFixed(6)} ${token.ticker}`
                  : `≈ ${formatCurrency(estimatedUsd)}`}
              </p>

              {/* Preset amounts (buy mode) */}
              {mode === 'buy' && (
                <div className="flex flex-wrap gap-2 mt-3 justify-center">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setAmount(preset.toString())}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                        numericAmount === preset
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50',
                      )}
                    >
                      ${preset}
                    </button>
                  ))}
                </div>
              )}

              {/* Sell: balance info */}
              {mode === 'sell' && userBalance > 0 && (
                <div className="flex items-center justify-between mt-3 text-xs">
                  <span className="text-muted-foreground">
                    Available: {userBalance.toFixed(6)} {token.ticker}
                  </span>
                  <button
                    onClick={() => setAmount(userBalance.toString())}
                    className="text-primary font-medium hover:underline"
                  >
                    Max
                  </button>
                </div>
              )}

              {/* Quote preview */}
              {quote && (
                <div className="mt-4 p-3 rounded-xl bg-secondary/50 border border-border text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">You pay</span>
                    <span className="font-medium">
                      {quote.inputAmountDisplay?.toFixed(6)}{' '}
                      {quote.inputToken?.ticker}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">You receive</span>
                    <span className="font-medium text-primary">
                      {quote.outputAmountDisplay?.toFixed(6)}{' '}
                      {quote.outputToken?.ticker}
                    </span>
                  </div>
                  {parseFloat(quote.priceImpactPct) > 0.5 && (
                    <div className="flex justify-between text-brand-red">
                      <span>Price impact</span>
                      <span>{parseFloat(quote.priceImpactPct).toFixed(2)}%</span>
                    </div>
                  )}
                </div>
              )}

              {/* Error */}
              {error && (
                <p className="mt-3 text-sm text-brand-red text-center">
                  {error}
                </p>
              )}

              {/* Execute button */}
              <Button
                onClick={step === 'preview' ? handleExecute : () => setStep('preview')}
                variant="brand"
                size="xl"
                className="w-full mt-4"
                disabled={
                  !numericAmount ||
                  numericAmount <= 0 ||
                  loading ||
                  executing ||
                  (!quote && !loading)
                }
              >
                {executing ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Executing…
                  </span>
                ) : loading ? (
                  'Getting quote…'
                ) : step === 'preview' && quote ? (
                  `Confirm ${mode === 'buy' ? 'Buy' : 'Sell'}`
                ) : (
                  `Review ${mode === 'buy' ? 'Buy' : 'Sell'}`
                )}
              </Button>

              {step === 'preview' && (
                <button
                  onClick={() => setStep('input')}
                  className="w-full mt-2 text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
                >
                  ← Edit amount
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
