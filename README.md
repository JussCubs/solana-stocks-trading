<p align="center">
  <img src="https://img.shields.io/badge/Solana-000?logo=solana&logoColor=9945FF&style=for-the-badge" alt="Solana" />
  <img src="https://img.shields.io/badge/Next.js_14-000?logo=nextdotjs&logoColor=fff&style=for-the-badge" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff&style=for-the-badge" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Jupiter_Ultra-000?logo=jupiter&logoColor=68D391&style=for-the-badge" alt="Jupiter" />
</p>

<h1 align="center">📈 ChainTrade</h1>
<h3 align="center">Trade US Stocks 24/7 On-Chain — The Robinhood of Solana</h3>

<p align="center">
  <strong>Buy AAPL, TSLA, NVDA, SPY, Gold — anytime, anywhere, in 60 seconds.</strong><br/>
  No broker. No T+2 settlement. No market hours. Just tap, trade, own.
</p>

<p align="center">
  <a href="#demo">🎬 Demo</a> •
  <a href="#why-this-matters">💡 Why This Matters</a> •
  <a href="#features">✨ Features</a> •
  <a href="#architecture">🏗 Architecture</a> •
  <a href="#quick-start">🚀 Quick Start</a> •
  <a href="#tech-stack">⚡ Tech Stack</a>
</p>

---

## 🎯 The Problem

**Traditional stock trading is broken:**

| Problem | Traditional | ChainTrade |
|---------|------------|------------|
| ⏰ Trading hours | Mon-Fri 9:30am-4pm ET | **24/7/365** |
| 🕐 Settlement | T+2 (2 business days) | **< 1 second** |
| 🌍 Access | US residents + broker account | **Anyone, anywhere** |
| 💰 Minimum | $500+ at most brokers | **$1** |
| 🔐 Custody | Broker holds your shares | **Self-custody** |
| 💳 Onramp | Wire transfer, days to clear | **Credit card, 60 seconds** |

## 💡 Why This Matters

> *"What if anyone in the world could buy Apple stock at 3am on a Sunday with a credit card?"*

ChainTrade makes this real. Using **tokenized stocks (xStocks)** on Solana, we've built a Robinhood-quality trading experience that works 24/7, settles instantly, and gives you true ownership of your assets.

**The thesis is simple:** Stocks are the world's largest asset class ($100T+). Putting them on-chain unlocks:
- 🌐 **Global access** — 4 billion people can't access US equities
- ⚡ **Instant settlement** — No T+2, no clearing houses
- 🔄 **24/7 markets** — Why should markets close?
- 🧩 **Composability** — Stocks as DeFi legos
- 🏦 **Self-custody** — No broker counterparty risk

---

## ✨ Features

### 📊 70+ Tradeable Assets
Real tokenized US stocks, ETFs, gold, and crypto — all on Solana.

| Category | Examples | Count |
|----------|---------|-------|
| 🖥 **Tech** | AAPL, NVDA, TSLA, META, AMZN, GOOGL, MSFT | 19 |
| 💰 **Finance** | JPM, GS, COIN, V, MA, BRK.B | 9 |
| 🏥 **Healthcare** | LLY, UNH, JNJ, PFE, NVO | 12 |
| 🏭 **Industrial** | WMT, HD, XOM, KO, MCD | 12 |
| 📊 **ETFs** | SPY, QQQ, VTI, TQQQ, TBLL | 5 |
| 🪙 **Commodities** | GLD (Gold), PAXG | 2 |
| 🔗 **Crypto** | SOL, USDC | 3+ |

### 📈 Interactive TradingView Charts
Real-time price charts powered by **[lightweight-charts](https://github.com/nicehash/lightweight-charts)** (same library behind TradingView):
- **Area charts** — Clean, minimal view with gradient fills
- **Candlestick charts** — Full OHLC data for technical analysis
- **Multiple timeframes** — 1H, 4H, 1D, 1W, 1M, 3M
- **Crosshair tooltips** — Precise price reading on hover
- Dark theme optimized with Solana-green/red coloring

### ⚡ Jupiter Ultra Integration
Powered by **Jupiter Ultra API** — the most advanced swap infrastructure on Solana:
- **Best prices** — Aggregates across all Solana DEXs
- **Dynamic slippage** — Automatic slippage protection
- **MEV protection** — Built-in transaction protection
- **One-click execution** — Quote → Sign → Execute in one flow

### 🔐 Privy Authentication
Seamless onboarding — no crypto knowledge required:
- **Email** — Just enter your email
- **Google** — One-click Google sign-in
- **Apple** — Apple Sign-In support
- **Embedded Solana wallet** — Auto-created, no seed phrase needed
- **External wallets** — Phantom, Solflare, etc. also supported

### 💳 Coinbase Fiat Onramp
Credit card → USDC → Stocks in 60 seconds:
- **Credit card & debit card** support
- **Bank transfer** for larger amounts
- **Apple Pay / Google Pay** for mobile
- **Direct to Solana** — USDC lands in your embedded wallet
- Powered by **Coinbase Commerce** (regulated, compliant)

### 💼 Portfolio Management
Real-time portfolio tracking with on-chain data:
- **Live balance scanning** — Reads SPL token balances directly from Solana RPC
- **Total portfolio value** — Auto-calculated from live prices
- **Asset allocation** — Visual breakdown of your holdings
- **One-tap trading** — Click any holding to buy/sell

### 📱 Mobile-First Design
Designed for mobile — works everywhere:
- **Bottom tab navigation** — Native app feel
- **Sticky buy/sell bar** — Always accessible on mobile
- **Touch-optimized** — 44px tap targets, smooth transitions
- **Safe area support** — Proper insets for notched phones

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     ChainTrade App                       │
│                   (Next.js 14 + React)                   │
├─────────────┬──────────────┬────────────────────────────┤
│   Auth      │   Trading    │   Portfolio                │
│  (Privy)    │  (Jupiter)   │  (Solana RPC)              │
├─────────────┼──────────────┼────────────────────────────┤
│  Email      │  Quote API   │  getTokenAccountsByOwner   │
│  Google     │  Sign (Privy)│  Jupiter Price API v2      │
│  Apple      │  Execute API │  Real-time polling (10s)   │
│  Embedded   │  Ultra v1    │  SPL Token balances        │
│  Wallet     │              │                            │
├─────────────┴──────────────┴────────────────────────────┤
│                    Solana Blockchain                      │
│          xStocks SPL Tokens  •  Jupiter Routing          │
│          USDC  •  SOL  •  Token Program                  │
└─────────────────────────────────────────────────────────┘
```

### Flow: Credit Card → Stock Ownership

```
User clicks "Fund Account"
    → Coinbase Onramp opens
    → User pays with credit card
    → USDC minted on Solana → user's wallet
    
User clicks "Buy AAPL"
    → Jupiter Ultra quotes best route
    → Transaction built server-side
    → Privy signs with embedded wallet
    → Jupiter executes atomically
    → AAPLx tokens land in wallet
    
Total time: ~60 seconds 🚀
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/JussCubs/chaintrade.git
cd chaintrade
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your API keys:

```env
# Required: Privy (auth) — get at dashboard.privy.io
NEXT_PUBLIC_PRIVY_APP_ID=your_privy_app_id

# Required: Helius (Solana RPC) — get at dashboard.helius.dev
NEXT_PUBLIC_HELIUS_RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY

# Optional: Coinbase Onramp (fiat) — get at coinbase.com/cloud
NEXT_PUBLIC_COINBASE_APP_ID=your_coinbase_app_id

# Optional: Jupiter API key (higher rate limits)
NEXT_PUBLIC_JUP_API_KEY=your_jup_api_key

# Optional: Referral account (earn 0.5% on trades)
NEXT_PUBLIC_JUP_REFERRAL_ACCOUNT=your_referral_pubkey
```

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

### 4. Build for Production

```bash
npm run build
npm start
```

---

## ⚡ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 14 (App Router) | SSR, API routes, routing |
| **Language** | TypeScript | Type safety everywhere |
| **Styling** | TailwindCSS + shadcn/ui | Rapid UI development |
| **Charts** | lightweight-charts | TradingView-quality charts |
| **Auth** | Privy | Email/social login + embedded wallets |
| **Swaps** | Jupiter Ultra API | Best price execution on Solana |
| **Fiat** | Coinbase Commerce | Credit card → USDC onramp |
| **Blockchain** | Solana + SPL Tokens | Instant settlement, low fees |
| **State** | React hooks + Zustand | Simple, efficient state management |
| **Toasts** | react-hot-toast | User notifications |

### Key Libraries
```json
{
  "@privy-io/react-auth": "Embedded wallet creation + auth",
  "@solana/web3.js": "Solana RPC communication",
  "@solana/spl-token": "SPL token balance reading",
  "lightweight-charts": "TradingView-grade charting",
  "@coinbase/cdp-sdk": "Coinbase Onramp JWT generation",
  "zustand": "Lightweight state management"
}
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page with featured stocks
│   ├── markets/page.tsx            # Browse 70+ tokenized assets
│   ├── trade/[ticker]/page.tsx     # Trade page with charts + buy/sell
│   ├── portfolio/page.tsx          # Portfolio with live balances
│   ├── api/
│   │   ├── swap/route.ts           # Jupiter Ultra quote proxy
│   │   ├── swap/execute/route.ts   # Jupiter Ultra execute proxy
│   │   ├── prices/route.ts         # Price API with server caching
│   │   └── coinbase-onramp/route.ts # Coinbase onramp session
│   ├── layout.tsx                  # Root layout + providers
│   └── globals.css                 # Theme + animations
├── components/
│   ├── trading-view-chart.tsx      # 📈 Interactive charts (lightweight-charts)
│   ├── buy-sell-modal.tsx          # Trading modal (quote → sign → execute)
│   ├── stock-card.tsx              # Reusable stock display card
│   ├── fund-account-button.tsx     # Coinbase onramp trigger
│   ├── nav-bar.tsx                 # Desktop + mobile navigation
│   └── ui/                         # shadcn/ui primitives
├── lib/
│   ├── token-registry.ts           # 70+ token definitions with mints
│   ├── swap-service.ts             # Jupiter Ultra swap logic
│   ├── price-service.ts            # Jupiter Price API v2 integration
│   ├── rpc-config.ts               # Solana RPC configuration
│   └── utils.ts                    # Formatting helpers
├── hooks/
│   └── use-auth.ts                 # Auth context hook
├── providers/
│   └── privy-provider.tsx          # Privy + auth bridge
└── data/
    └── tokens.json                 # Token metadata
```

---

## 🔑 How It Works (Technical Deep Dive)

### Token Registry
Every tradeable asset maps to a Solana SPL token via the **xStocks protocol**. Our registry (`token-registry.ts`) contains 70+ tokens with:
- Solana mint addresses (on-chain SPL tokens)
- Metadata (ticker, name, sector, decimals)
- Logo URLs for rich UI display

### Jupiter Ultra API
We use Jupiter's Ultra API for optimal trade execution:

```typescript
// 1. Get quote with transaction
GET /ultra/v1/order?inputMint=USDC&outputMint=AAPLx&amount=50000000&taker=USER_WALLET

// 2. Client signs with Privy embedded wallet
const signed = await signTransaction({ transaction: txBytes, wallet });

// 3. Execute atomically
POST /ultra/v1/execute { signedTransaction, requestId }
```

Key features: dynamic slippage, MEV protection, referral fees (0.5% revenue).

### Price Service
Real-time prices via Jupiter Price API v2 with:
- 10-second polling intervals
- In-memory caching (server + client)
- Batch fetching (100 tokens per request)
- Graceful degradation (stale cache on errors)

### Privy Auth Flow
```
User clicks "Get Started"
  → Privy modal: Email / Google / Apple
  → Embedded Solana wallet auto-created
  → No seed phrase, no browser extension
  → Ready to trade in 10 seconds
```

---

## 🏆 What Makes This Special

1. **Real product, not a toy** — 70+ real tokenized assets, real Jupiter swaps, real Coinbase onramp
2. **60-second onboarding** — Credit card to stock ownership, no crypto knowledge needed
3. **24/7 trading** — Markets literally never close
4. **Robinhood UX** — Clean, mobile-first, dark theme, animations
5. **TradingView charts** — Professional-grade charting with lightweight-charts
6. **Self-custody** — Your keys, your stocks, no broker counterparty risk
7. **Revenue model** — 0.5% referral fee on every trade via Jupiter
8. **Global access** — Anyone in the world can trade US equities

---

## 🗺 Roadmap

- [ ] Real-time OHLCV data from Birdeye/Jupiter
- [ ] Limit orders via Jupiter DCA
- [ ] Portfolio P&L tracking with historical data
- [ ] Push notifications for price alerts
- [ ] Social features (copy trading, leaderboards)
- [ ] Mobile app (React Native/Expo)
- [ ] Advanced order types (stop-loss, take-profit)

---

## 📄 License

MIT — Build freely.

---

<p align="center">
  <strong>Built for the <a href="https://www.colosseum.org/">Colosseum Agent Hackathon</a> on Solana</strong><br/>
  <em>Because stock markets should never close.</em>
</p>
