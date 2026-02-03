/**
 * Solana RPC Configuration
 * Adapted from refinORE
 */

export function getSolanaRpcUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ||
    process.env.NEXT_PUBLIC_HELIUS_RPC_URL ||
    'https://api.mainnet-beta.solana.com'
  );
}

export function getSolanaWebSocketUrl(): string {
  const rpcUrl = getSolanaRpcUrl();
  if (rpcUrl.startsWith('wss://')) return rpcUrl;
  if (rpcUrl.startsWith('https://')) return rpcUrl.replace(/^https:/, 'wss:');
  return 'wss://api.mainnet-beta.solana.com';
}
