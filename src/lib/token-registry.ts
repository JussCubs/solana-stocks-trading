/**
 * Token Registry — Complete mapping of all tradeable assets
 * Mint addresses sourced from xstocks.com/us/products (Solana SPL tokens)
 */

export type AssetType = 'stock' | 'etf' | 'commodity' | 'crypto';
export type Protocol = 'xstocks' | 'ondo' | 'paxos' | 'native';
export type Sector = 
  | 'tech' 
  | 'finance' 
  | 'healthcare' 
  | 'industrial' 
  | 'etf' 
  | 'commodity' 
  | 'crypto'
  | 'meme';

export interface TokenInfo {
  ticker: string;         // e.g. "AAPL"
  xTicker: string;        // e.g. "AAPLx"
  name: string;           // e.g. "Apple Inc."
  mint: string;           // Solana mint address
  decimals: number;       // Token decimals (usually 6 for xStocks)
  logoUrl: string;        // Logo URL
  sector: Sector;
  assetType: AssetType;
  protocol: Protocol;
  description?: string;
  isActive: boolean;
}

// Logo helper — uses logo.dev for stock logos, custom for crypto/commodities
function stockLogo(ticker: string): string {
  // Use a consistent logo service
  const map: Record<string, string> = {
    'SOL': 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png',
    'USDC': 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png',
    'GLDx': 'https://img.icons8.com/fluency/96/gold-bars.png',
    'PAXG': 'https://assets.coingecko.com/coins/images/9519/standard/paxgold.png',
  };
  if (map[ticker]) return map[ticker];
  // For stocks, use a ticker-based approach
  return `https://img.logo.dev/ticker/${ticker}?token=pk_anonymous`;
}

/**
 * Complete xStocks token registry with Solana mint addresses
 * All sourced from https://xstocks.com/us/products
 */
export const TOKEN_REGISTRY: Record<string, TokenInfo> = {
  // ═══════════════════════════════════════════
  // 🖥 TECH
  // ═══════════════════════════════════════════
  'AAPL': {
    ticker: 'AAPL', xTicker: 'AAPLx', name: 'Apple Inc.',
    mint: 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp',
    decimals: 6, logoUrl: stockLogo('AAPL'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.',
  },
  'MSFT': {
    ticker: 'MSFT', xTicker: 'MSFTx', name: 'Microsoft Corp.',
    mint: 'XspzcW1PRtgf6Wj92HCiZdjzKCyFekVD8P5Ueh3dRMX',
    decimals: 6, logoUrl: stockLogo('MSFT'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Microsoft develops and supports software, services, devices, and solutions worldwide.',
  },
  'NVDA': {
    ticker: 'NVDA', xTicker: 'NVDAx', name: 'NVIDIA Corp.',
    mint: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh',
    decimals: 6, logoUrl: stockLogo('NVDA'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'NVIDIA designs and sells computer graphics processors, chipsets, and related multimedia software.',
  },
  'AMZN': {
    ticker: 'AMZN', xTicker: 'AMZNx', name: 'Amazon.com Inc.',
    mint: 'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg',
    decimals: 6, logoUrl: stockLogo('AMZN'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Amazon.com engages in retail sale of consumer products, advertising, and subscription services globally.',
  },
  'GOOGL': {
    ticker: 'GOOGL', xTicker: 'GOOGLx', name: 'Alphabet Inc.',
    mint: 'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN',
    decimals: 6, logoUrl: stockLogo('GOOGL'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Alphabet is a holding company that provides web-based search, advertisements, and cloud computing.',
  },
  'META': {
    ticker: 'META', xTicker: 'METAx', name: 'Meta Platforms Inc.',
    mint: 'Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu',
    decimals: 6, logoUrl: stockLogo('META'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Meta Platforms develops products that enable people to connect through mobile devices, personal computers, and VR headsets.',
  },
  'NFLX': {
    ticker: 'NFLX', xTicker: 'NFLXx', name: 'Netflix Inc.',
    mint: 'XsEH7wWfJJu2ZT3UCFeVfALnVA6CP5ur7Ee11KmzVpL',
    decimals: 6, logoUrl: stockLogo('NFLX'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Netflix provides entertainment services with TV series, documentaries, feature films, and mobile games.',
  },
  'CRM': {
    ticker: 'CRM', xTicker: 'CRMx', name: 'Salesforce Inc.',
    mint: 'XsczbcQ3zfcgAEt9qHQES8pxKAVG5rujPSHQEXi4kaN',
    decimals: 6, logoUrl: stockLogo('CRM'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Salesforce provides customer relationship management technology for companies worldwide.',
  },
  'ORCL': {
    ticker: 'ORCL', xTicker: 'ORCLx', name: 'Oracle Corp.',
    mint: 'XsjFwUPiLofddX5cWFHW35GCbXcSu1BCUGfxoQAQjeL',
    decimals: 6, logoUrl: stockLogo('ORCL'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Oracle provides products and services that address enterprise information technology environments worldwide.',
  },
  'PLTR': {
    ticker: 'PLTR', xTicker: 'PLTRx', name: 'Palantir Technologies',
    mint: 'XsoBhf2ufR8fTyNSjqfU71DYGaE6Z3SUGAidpzriAA4',
    decimals: 6, logoUrl: stockLogo('PLTR'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Palantir builds and deploys software platforms for the intelligence community and commercial enterprises.',
  },
  'CRWD': {
    ticker: 'CRWD', xTicker: 'CRWDx', name: 'CrowdStrike Holdings',
    mint: 'Xs7xXqkcK7K8urEqGg52SECi79dRp2cEKKuYjUePYDw',
    decimals: 6, logoUrl: stockLogo('CRWD'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'CrowdStrike provides cloud-delivered protection of endpoints, cloud workloads, identity, and data.',
  },
  'MRVL': {
    ticker: 'MRVL', xTicker: 'MRVLx', name: 'Marvell Technology',
    mint: 'XsuxRGDzbLjnJ72v74b7p9VY6N66uYgTCyfwwRjVCJA',
    decimals: 6, logoUrl: stockLogo('MRVL'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Marvell Technology provides data infrastructure semiconductor solutions.',
  },
  'AVGO': {
    ticker: 'AVGO', xTicker: 'AVGOx', name: 'Broadcom Inc.',
    mint: 'XsgSaSvNSqLTtFuyWPBhK9196Xb9Bbdyjj4fH3cPJGo',
    decimals: 6, logoUrl: stockLogo('AVGO'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Broadcom designs, develops, and supplies various semiconductor and infrastructure software solutions.',
  },
  'CSCO': {
    ticker: 'CSCO', xTicker: 'CSCOx', name: 'Cisco Systems',
    mint: 'Xsr3pdLQyXvDJBFgpR5nexCEZwXvigb8wbPYp4YoNFf',
    decimals: 6, logoUrl: stockLogo('CSCO'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Cisco Systems designs and sells networking, security, and collaboration technology.',
  },
  'ACN': {
    ticker: 'ACN', xTicker: 'ACNx', name: 'Accenture plc',
    mint: 'Xs5UJzmCRQ8DWZjskExdSQDnbE6iLkRu2jjrRAB1JSU',
    decimals: 6, logoUrl: stockLogo('ACN'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Accenture provides strategy, consulting, digital, technology, and operations services.',
  },
  'IBM': {
    ticker: 'IBM', xTicker: 'IBMx', name: 'IBM Corp.',
    mint: 'XspwhyYPdWVM8XBHZnpS9hgyag9MKjLRyE3tVfmCbSr',
    decimals: 6, logoUrl: stockLogo('IBM'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'International Business Machines provides integrated solutions and services worldwide.',
  },
  'INTC': {
    ticker: 'INTC', xTicker: 'INTCx', name: 'Intel Corp.',
    mint: 'XshPgPdXFRWB8tP1j82rebb2Q9rPgGX37RuqzohmArM',
    decimals: 6, logoUrl: stockLogo('INTC'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Intel designs, develops, manufactures, and sells computing and related products and services.',
  },
  'APP': {
    ticker: 'APP', xTicker: 'APPx', name: 'AppLovin Corp.',
    mint: 'XsPdAVBi8Zc1xvv53k4JcMrQaEDTgkGqKYeh7AYgPHV',
    decimals: 6, logoUrl: stockLogo('APP'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'AppLovin is a technology company providing a platform for app developers to market, monetize, analyze, and publish their apps.',
  },
  'TSLA': {
    ticker: 'TSLA', xTicker: 'TSLAx', name: 'Tesla Inc.',
    mint: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB',
    decimals: 6, logoUrl: stockLogo('TSLA'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Tesla designs, develops, manufactures, and sells electric vehicles, and energy generation and storage systems.',
  },

  // ═══════════════════════════════════════════
  // 💰 FINANCE
  // ═══════════════════════════════════════════
  'JPM': {
    ticker: 'JPM', xTicker: 'JPMx', name: 'JPMorgan Chase & Co.',
    mint: 'XsMAqkcKsUewDrzVkait4e5u4y8REgtyS7jWgCpLV2C',
    decimals: 6, logoUrl: stockLogo('JPM'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'JPMorgan Chase is a financial holding company providing investment banking, financial services, and asset management.',
  },
  'GS': {
    ticker: 'GS', xTicker: 'GSx', name: 'Goldman Sachs Group',
    mint: 'XsgaUyp4jd1fNBCxgtTKkW64xnnhQcvgaxzsbAq5ZD1',
    decimals: 6, logoUrl: stockLogo('GS'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Goldman Sachs is a global investment banking, securities, and investment management firm.',
  },
  'BAC': {
    ticker: 'BAC', xTicker: 'BACx', name: 'Bank of America',
    mint: 'XswsQk4duEQmCbGzfqUUWYmi7pV7xpJ9eEmLHXCaEQP',
    decimals: 6, logoUrl: stockLogo('BAC'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Bank of America is a global financial institution providing banking and financial services.',
  },
  'V': {
    ticker: 'V', xTicker: 'Vx', name: 'Visa Inc.',
    mint: 'XsqgsbXwWogGJsNcVZ3TyVouy2MbTkfCFhCGGGcQZ2p',
    decimals: 6, logoUrl: stockLogo('V'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Visa operates as a payments technology company worldwide.',
  },
  'MA': {
    ticker: 'MA', xTicker: 'MAx', name: 'Mastercard Inc.',
    mint: 'XsApJFV9MAktqnAc6jqzsHVujxkGm9xcSUffaBoYLKC',
    decimals: 6, logoUrl: stockLogo('MA'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Mastercard is a technology company in the global payments industry.',
  },
  'BRK.B': {
    ticker: 'BRK.B', xTicker: 'BRK.Bx', name: 'Berkshire Hathaway',
    mint: 'Xs6B6zawENwAbWVi7w92rjazLuAr5Az59qgWKcNb45x',
    decimals: 6, logoUrl: stockLogo('BRK.B'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Berkshire Hathaway is a holding company owning subsidiaries engaged in insurance, freight rail, utilities, and more.',
  },
  'COIN': {
    ticker: 'COIN', xTicker: 'COINx', name: 'Coinbase Global',
    mint: 'Xs7ZdzSHLU9ftNJsii5fCeJhoRWSC32SQGzGQtePxNu',
    decimals: 6, logoUrl: stockLogo('COIN'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Coinbase Global provides financial infrastructure and technology for the cryptocurrency economy.',
  },
  'HOOD': {
    ticker: 'HOOD', xTicker: 'HOODx', name: 'Robinhood Markets',
    mint: 'XsvNBAYkrDRNhA7wPHQfX3ZUXZyZLdnCQDfHZ56bzpg',
    decimals: 6, logoUrl: stockLogo('HOOD'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Robinhood Markets operates a financial services platform for equities, crypto, and options.',
  },

  // ═══════════════════════════════════════════
  // 🏥 HEALTHCARE
  // ═══════════════════════════════════════════
  'JNJ': {
    ticker: 'JNJ', xTicker: 'JNJx', name: 'Johnson & Johnson',
    mint: 'XsGVi5eo1Dh2zUpic4qACcjuWGjNv8GCt3dm5XcX6Dn',
    decimals: 6, logoUrl: stockLogo('JNJ'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Johnson & Johnson researches, develops, manufactures, and sells healthcare products worldwide.',
  },
  'LLY': {
    ticker: 'LLY', xTicker: 'LLYx', name: 'Eli Lilly & Co.',
    mint: 'Xsnuv4omNoHozR6EEW5mXkw8Nrny5rB3jVfLqi6gKMH',
    decimals: 6, logoUrl: stockLogo('LLY'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Eli Lilly discovers, develops, and markets pharmaceutical products worldwide.',
  },
  'UNH': {
    ticker: 'UNH', xTicker: 'UNHx', name: 'UnitedHealth Group',
    mint: 'XszvaiXGPwvk2nwb3o9C1CX4K6zH8sez11E6uyup6fe',
    decimals: 6, logoUrl: stockLogo('UNH'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'UnitedHealth Group is a diversified health care company offering health benefits and services.',
  },
  'PFE': {
    ticker: 'PFE', xTicker: 'PFEx', name: 'Pfizer Inc.',
    mint: 'XsAtbqkAP1HJxy7hFDeq7ok6yM43DQ9mQ1Rh861X8rw',
    decimals: 6, logoUrl: stockLogo('PFE'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Pfizer discovers, develops, manufactures, and sells biopharmaceutical products worldwide.',
  },
  'MRK': {
    ticker: 'MRK', xTicker: 'MRKx', name: 'Merck & Co.',
    mint: 'XsnQnU7AdbRZYe2akqqpibDdXjkieGFfSkbkjX1Sd1X',
    decimals: 6, logoUrl: stockLogo('MRK'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Merck operates as a healthcare company providing innovative health solutions.',
  },
  'ABT': {
    ticker: 'ABT', xTicker: 'ABTx', name: 'Abbott Laboratories',
    mint: 'XsHtf5RpxsQ7jeJ9ivNewouZKJHbPxhPoEy6yYvULr7',
    decimals: 6, logoUrl: stockLogo('ABT'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Abbott Laboratories discovers, develops, manufactures, and sells health care products worldwide.',
  },
  'ABBV': {
    ticker: 'ABBV', xTicker: 'ABBVx', name: 'AbbVie Inc.',
    mint: 'XswbinNKyPmzTa5CskMbCPvMW6G5CMnZXZEeQSSQoie',
    decimals: 6, logoUrl: stockLogo('ABBV'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'AbbVie discovers, develops, manufactures, and sells pharmaceuticals in immunology, oncology, and more.',
  },
  'NVO': {
    ticker: 'NVO', xTicker: 'NVOx', name: 'Novo Nordisk',
    mint: 'XsfAzPzYrYjd4Dpa9BU3cusBsvWfVB9gBcyGC87S57n',
    decimals: 6, logoUrl: stockLogo('NVO'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Novo Nordisk engages in diabetes and obesity care and offers products for rare blood and endocrine disorders.',
  },
  'TMO': {
    ticker: 'TMO', xTicker: 'TMOx', name: 'Thermo Fisher Scientific',
    mint: 'Xs8drBWy3Sd5QY3aifG9kt9KFs2K3PGZmx7jWrsrk57',
    decimals: 6, logoUrl: stockLogo('TMO'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Thermo Fisher Scientific provides scientific instrumentation, reagents, consumables, and software.',
  },
  'MDT': {
    ticker: 'MDT', xTicker: 'MDTx', name: 'Medtronic plc',
    mint: 'XsDgw22qRLTv5Uwuzn6T63cW69exG41T6gwQhEK22u2',
    decimals: 6, logoUrl: stockLogo('MDT'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Medtronic develops and manufactures medical devices and therapies for chronic diseases.',
  },
  'DHR': {
    ticker: 'DHR', xTicker: 'DHRx', name: 'Danaher Corp.',
    mint: 'Xseo8tgCZfkHxWS9xbFYeKFyMSbWEvZGFV1Gh53GtCV',
    decimals: 6, logoUrl: stockLogo('DHR'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Danaher designs, manufactures, and markets professional, medical, industrial, and commercial products.',
  },
  'AZN': {
    ticker: 'AZN', xTicker: 'AZNx', name: 'AstraZeneca plc',
    mint: 'Xs3ZFkPYT2BN7qBMqf1j1bfTeTm1rFzEFSsQ1z3wAKU',
    decimals: 6, logoUrl: stockLogo('AZN'), sector: 'healthcare', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'AstraZeneca discovers, develops, manufactures, and commercializes prescription medicines.',
  },

  // ═══════════════════════════════════════════
  // 🏭 INDUSTRIAL / CONSUMER
  // ═══════════════════════════════════════════
  'HD': {
    ticker: 'HD', xTicker: 'HDx', name: 'Home Depot Inc.',
    mint: 'XszjVtyhowGjSC5odCqBpW1CtXXwXjYokymrk7fGKD3',
    decimals: 6, logoUrl: stockLogo('HD'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'The Home Depot operates as a home improvement retailer worldwide.',
  },
  'WMT': {
    ticker: 'WMT', xTicker: 'WMTx', name: 'Walmart Inc.',
    mint: 'Xs151QeqTCiuKtinzfRATnUESM2xTU6V9Wy8Vy538ci',
    decimals: 6, logoUrl: stockLogo('WMT'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Walmart operates a chain of hypermarkets, discount department stores, and grocery stores.',
  },
  'MCD': {
    ticker: 'MCD', xTicker: 'MCDx', name: "McDonald's Corp.",
    mint: 'XsqE9cRRpzxcGKDXj1BJ7Xmg4GRhZoyY1KpmGSxAWT2',
    decimals: 6, logoUrl: stockLogo('MCD'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: "McDonald's operates and franchises restaurants worldwide.",
  },
  'PG': {
    ticker: 'PG', xTicker: 'PGx', name: 'Procter & Gamble',
    mint: 'XsYdjDjNUygZ7yGKfQaB6TxLh2gC6RRjzLtLAGJrhzV',
    decimals: 6, logoUrl: stockLogo('PG'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'The Procter & Gamble Company provides branded consumer packaged goods worldwide.',
  },
  'KO': {
    ticker: 'KO', xTicker: 'KOx', name: 'Coca-Cola Co.',
    mint: 'XsaBXg8dU5cPM6ehmVctMkVqoiRG2ZjMo1cyBJ3AykQ',
    decimals: 6, logoUrl: stockLogo('KO'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'The Coca-Cola Company manufactures, markets, and sells various nonalcoholic beverages worldwide.',
  },
  'PEP': {
    ticker: 'PEP', xTicker: 'PEPx', name: 'PepsiCo Inc.',
    mint: 'Xsv99frTRUeornyvCfvhnDesQDWuvns1M852Pez91vF',
    decimals: 6, logoUrl: stockLogo('PEP'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'PepsiCo manufactures, markets, distributes, and sells beverages and foods worldwide.',
  },
  'PM': {
    ticker: 'PM', xTicker: 'PMx', name: 'Philip Morris Intl.',
    mint: 'Xsba6tUnSjDae2VcopDB6FGGDaxRrewFCDa5hKn5vT3',
    decimals: 6, logoUrl: stockLogo('PM'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Philip Morris International manufactures and sells cigarettes and smoke-free products.',
  },
  'HON': {
    ticker: 'HON', xTicker: 'HONx', name: 'Honeywell Intl.',
    mint: 'XsRbLZthfABAPAfumWNEJhPyiKDW6TvDVeAeW7oKqA2',
    decimals: 6, logoUrl: stockLogo('HON'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Honeywell International operates as a diversified technology and manufacturing company.',
  },
  'XOM': {
    ticker: 'XOM', xTicker: 'XOMx', name: 'Exxon Mobil Corp.',
    mint: 'XsaHND8sHyfMfsWPj6kSdd5VwvCayZvjYgKmmcNL5qh',
    decimals: 6, logoUrl: stockLogo('XOM'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Exxon Mobil explores for, produces, and sells crude oil, natural gas, and petroleum products.',
  },
  'CVX': {
    ticker: 'CVX', xTicker: 'CVXx', name: 'Chevron Corp.',
    mint: 'XsNNMt7WTNA2sV3jrb1NNfNgapxRF5i4i6GcnTRRHts',
    decimals: 6, logoUrl: stockLogo('CVX'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Chevron is an integrated energy and chemicals company.',
  },
  'LIN': {
    ticker: 'LIN', xTicker: 'LINx', name: 'Linde plc',
    mint: 'XsSr8anD1hkvNMu8XQiVcmiaTP7XGvYu7Q58LdmtE8Z',
    decimals: 6, logoUrl: stockLogo('LIN'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Linde is a global industrial gases and engineering company.',
  },
  'CMCSA': {
    ticker: 'CMCSA', xTicker: 'CMCSAx', name: 'Comcast Corp.',
    mint: 'XsvKCaNsxg2GN8jjUmq71qukMJr7Q1c5R2Mk9P8kcS8',
    decimals: 6, logoUrl: stockLogo('CMCSA'), sector: 'industrial', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Comcast is a global media and technology company with cable communications, media, and theme parks.',
  },

  // ═══════════════════════════════════════════
  // 📊 ETFs
  // ═══════════════════════════════════════════
  'SPY': {
    ticker: 'SPY', xTicker: 'SPYx', name: 'S&P 500 ETF',
    mint: 'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W',
    decimals: 6, logoUrl: stockLogo('SPY'), sector: 'etf', assetType: 'etf', protocol: 'xstocks', isActive: true,
    description: 'SPDR S&P 500 ETF Trust — tracks the S&P 500 Index, the leading benchmark for US large-cap equities.',
  },
  'QQQ': {
    ticker: 'QQQ', xTicker: 'QQQx', name: 'Nasdaq 100 ETF',
    mint: 'Xs8S1uUs1zvS2p7iwtsG3b6fkhpvmwz4GYU3gWAmWHZ',
    decimals: 6, logoUrl: stockLogo('QQQ'), sector: 'etf', assetType: 'etf', protocol: 'xstocks', isActive: true,
    description: 'Invesco QQQ Trust — tracks the Nasdaq-100 Index, heavy in technology and growth companies.',
  },
  'VTI': {
    ticker: 'VTI', xTicker: 'VTIx', name: 'Total Stock Market ETF',
    mint: 'XsssYEQjzxBCFgvYFFNuhJFBeHNdLWYeUSP8F45cDr9',
    decimals: 6, logoUrl: stockLogo('VTI'), sector: 'etf', assetType: 'etf', protocol: 'xstocks', isActive: true,
    description: 'Vanguard Total Stock Market ETF — tracks the entire US stock market.',
  },
  'TQQQ': {
    ticker: 'TQQQ', xTicker: 'TQQQx', name: '3x Leveraged Nasdaq ETF',
    mint: 'XsjQP3iMAaQ3kQScQKthQpx9ALRbjKAjQtHg6TFomoc',
    decimals: 6, logoUrl: stockLogo('TQQQ'), sector: 'etf', assetType: 'etf', protocol: 'xstocks', isActive: true,
    description: 'ProShares UltraPro QQQ — provides 3x daily leveraged exposure to the Nasdaq-100.',
  },
  'TBLL': {
    ticker: 'TBLL', xTicker: 'TBLLx', name: 'Treasury Bill ETF',
    mint: 'XsqBC5tcVQLYt8wqGCHRnAUUecbRYXoJCReD6w7QEKp',
    decimals: 6, logoUrl: stockLogo('TBLL'), sector: 'etf', assetType: 'etf', protocol: 'xstocks', isActive: true,
    description: 'TBLL xStock — provides exposure to US Treasury Bills.',
  },

  // ═══════════════════════════════════════════
  // 🎮 MEME / POPULAR
  // ═══════════════════════════════════════════
  'GME': {
    ticker: 'GME', xTicker: 'GMEx', name: 'GameStop Corp.',
    mint: 'Xsf9mBktVB9BSU5kf4nHxPq5hCBJ2j2ui3ecFGxPRGc',
    decimals: 6, logoUrl: stockLogo('GME'), sector: 'meme', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'GameStop is a specialty retailer providing games, entertainment products, and technology.',
  },
  'MSTR': {
    ticker: 'MSTR', xTicker: 'MSTRx', name: 'MicroStrategy Inc.',
    mint: 'XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ',
    decimals: 6, logoUrl: stockLogo('MSTR'), sector: 'meme', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'MicroStrategy provides enterprise analytics and mobility software and is the largest corporate Bitcoin holder.',
  },

  // ═══════════════════════════════════════════
  // 🪙 COMMODITIES
  // ═══════════════════════════════════════════
  'GLD': {
    ticker: 'GLD', xTicker: 'GLDx', name: 'Gold (xStocks)',
    mint: 'Xsv9hRk1z5ystj9MhnA7Lq4vjSsLwzL2nxrwmwtD3re',
    decimals: 6, logoUrl: stockLogo('GLDx'), sector: 'commodity', assetType: 'commodity', protocol: 'xstocks', isActive: true,
    description: 'GLDx — Tokenized gold backed 1:1 by physical gold, tradeable 24/7 on Solana.',
  },
  'PAXG': {
    ticker: 'PAXG', xTicker: 'PAXG', name: 'Paxos Gold',
    mint: 'C6oFsE8nXRDThzrMEQ5SxaNFGKoyyfWDDVPw37JKvPTe',
    decimals: 6, logoUrl: stockLogo('PAXG'), sector: 'commodity', assetType: 'commodity', protocol: 'paxos', isActive: true,
    description: 'PAXG — Each token is backed by one fine troy ounce of gold stored in London vaults.',
  },

  // ═══════════════════════════════════════════
  // 🔗 CRYPTO (Base pairs)
  // ═══════════════════════════════════════════
  'SOL': {
    ticker: 'SOL', xTicker: 'SOL', name: 'Solana',
    mint: 'So11111111111111111111111111111111111111112',
    decimals: 9, logoUrl: stockLogo('SOL'), sector: 'crypto', assetType: 'crypto', protocol: 'native', isActive: true,
    description: 'Solana — High-performance blockchain supporting builders around the world creating crypto apps.',
  },
  'USDC': {
    ticker: 'USDC', xTicker: 'USDC', name: 'USD Coin',
    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    decimals: 6, logoUrl: stockLogo('USDC'), sector: 'crypto', assetType: 'crypto', protocol: 'native', isActive: true,
    description: 'USDC — A stablecoin fully backed by US dollar assets, maintained by Circle.',
  },

  // ═══════════════════════════════════════════
  // Additional xStocks
  // ═══════════════════════════════════════════
  'AMBR': {
    ticker: 'AMBR', xTicker: 'AMBRx', name: 'Amber',
    mint: 'XsaQTCgebC2KPbf27KUhdv5JFvHhQ4GDAPURwrEhAzb',
    decimals: 6, logoUrl: stockLogo('AMBR'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
  },
  'CRCL': {
    ticker: 'CRCL', xTicker: 'CRCLx', name: 'Circle',
    mint: 'XsueG8BtpquVJX9LVLLEGuViXUungE6WmK5YZ3p3bd1',
    decimals: 6, logoUrl: stockLogo('CRCL'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
    description: 'Circle is the issuer of USDC stablecoin.',
  },
  'DFDV': {
    ticker: 'DFDV', xTicker: 'DFDVx', name: 'DeFi Development Corp.',
    mint: 'Xs2yquAgsHByNzx68WJC55WHjHBvG9JsMB7CWjTLyPy',
    decimals: 6, logoUrl: stockLogo('DFDV'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
  },
  'OPEN': {
    ticker: 'OPEN', xTicker: 'OPENx', name: 'Opendoor Technologies',
    mint: 'XsGtpmjhmC8kyjVSWL4VicGu36ceq9u55PTgF8bhGv6',
    decimals: 6, logoUrl: stockLogo('OPEN'), sector: 'tech', assetType: 'stock', protocol: 'xstocks', isActive: true,
  },
  'STRC': {
    ticker: 'STRC', xTicker: 'STRCx', name: 'Strategy PP Variable',
    mint: 'Xs78JED6PFZxWc2wCEPspZW9kL3Se5J7L5TChKgsidH',
    decimals: 6, logoUrl: stockLogo('STRC'), sector: 'finance', assetType: 'stock', protocol: 'xstocks', isActive: true,
  },
  'TONX': {
    ticker: 'TONX', xTicker: 'TONXx', name: 'TON xStock',
    mint: 'XscE4GUcsYhcyZu5ATiGUMmhxYa1D5fwbpJw4K6K4dp',
    decimals: 6, logoUrl: stockLogo('TONX'), sector: 'crypto', assetType: 'crypto', protocol: 'xstocks', isActive: true,
  },
};

// ═══════════════════════════════════════════
// Helper functions
// ═══════════════════════════════════════════

/** Get token info by ticker */
export function getTokenByTicker(ticker: string): TokenInfo | undefined {
  return TOKEN_REGISTRY[ticker.toUpperCase()];
}

/** Get token info by mint address */
export function getTokenByMint(mint: string): TokenInfo | undefined {
  return Object.values(TOKEN_REGISTRY).find(t => t.mint === mint);
}

/** Get all tokens of a specific sector */
export function getTokensBySector(sector: Sector): TokenInfo[] {
  return Object.values(TOKEN_REGISTRY).filter(t => t.sector === sector && t.isActive);
}

/** Get all tokens of a specific asset type */
export function getTokensByType(assetType: AssetType): TokenInfo[] {
  return Object.values(TOKEN_REGISTRY).filter(t => t.assetType === assetType && t.isActive);
}

/** Get all active tokens */
export function getAllTokens(): TokenInfo[] {
  return Object.values(TOKEN_REGISTRY).filter(t => t.isActive);
}

/** Get all stock tokens (excluding crypto, commodities) */
export function getAllStocks(): TokenInfo[] {
  return Object.values(TOKEN_REGISTRY).filter(t => 
    t.isActive && (t.assetType === 'stock' || t.assetType === 'etf')
  );
}

/** Get featured tokens for the landing page */
export function getFeaturedTokens(): TokenInfo[] {
  const featured = ['AAPL', 'TSLA', 'NVDA', 'SPY', 'GLD', 'AMZN', 'GOOGL', 'META'];
  return featured.map(t => TOKEN_REGISTRY[t]).filter(Boolean);
}

/** Get a flat TOKEN_MINTS map (ticker → mint) for the swap service */
export function getTokenMintsMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [ticker, info] of Object.entries(TOKEN_REGISTRY)) {
    map[ticker] = info.mint;
  }
  return map;
}

/** Sector display info */
export const SECTOR_INFO: Record<Sector, { label: string; emoji: string }> = {
  tech: { label: 'Technology', emoji: '🖥' },
  finance: { label: 'Finance', emoji: '💰' },
  healthcare: { label: 'Healthcare', emoji: '🏥' },
  industrial: { label: 'Industrial', emoji: '🏭' },
  etf: { label: 'ETFs', emoji: '📊' },
  commodity: { label: 'Commodities', emoji: '🪙' },
  crypto: { label: 'Crypto', emoji: '🔗' },
  meme: { label: 'Popular', emoji: '🎮' },
};
