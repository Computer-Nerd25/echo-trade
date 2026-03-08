# Echo-Trade

> **Learn by doing.** A professional-grade stock trading simulator built for financial literacy and risk-free practice.

Echo-Trade is an open-source trading simulator that mirrors the experience of platforms like Robinhood and Investopedia. Practice buying and selling stocks with paper money, explore real market data, and master portfolio management—without risking a single dollar.

---

## Features

### Real-Time Candles
- **Finnhub Candle API** – True OHLCV candle data at multiple resolutions
- **Dynamic timeframes** – 1D (5-min bars), 1W (hourly), 1M/1Y/ALL (daily)
- **Robinhood-style charts** – Linear and step-after interpolation, neon glow, dynamic green/red coloring

### Hype Meter
- Sentiment indicator to help you recognize when a stock may be overhyped
- Visual cues and warnings when buying near 52-week highs

### Investopedia-Style Portfolio Math
- **Total Equity** = Cash Balance + Market Value of all holdings (live-updating)
- **Unrealized P/L** = (Current Price − Avg Purchase Price) × Quantity
- **Realized P/L** – Correct profit/loss tracking on every sale
- Weighted-average cost basis for accurate gain calculations

### Professional Trading Features
- Market and limit orders with live execution when price hits target
- NYSE/NASDAQ market hours (9:30 AM – 4:00 PM EST) with trading disabled when closed
- Swipe-to-confirm purchase (mobile-inspired UX)
- Full trade history with timestamps, quantity, and total price

### Additional Highlights
- Live price polling, news feed, bid/ask display
- Asset allocation pie chart with % weights
- Optional Firebase leaderboard for friendly competition

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React 18 |
| **Build** | Vite 5 |
| **Styling** | Tailwind CSS |
| **Charts** | Recharts |
| **Data** | Finnhub API (quotes, candles, news, symbols) |
| **State** | React Context + localStorage |
| **UX** | Framer Motion, Sonner (toasts) |

---

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/echo-trade.git
   cd echo-trade
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up your Finnhub API key**
   - Get a free key at [finnhub.io](https://finnhub.io)
   - Create a `.env` file in the project root:
     ```env
     VITE_FINNHUB_API_KEY=your_api_key_here
     ```

4. **Run the dev server**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) and start trading.

---

## Roadmap

- [ ] **Crypto Support** – Add BTC, ETH, and other crypto pairs with simulated trading
- [ ] **Multiplayer Leagues** – Create private leagues, invite friends, compete on returns
- [ ] **Mobile App** – Native or PWA for on-the-go paper trading
- [ ] **Options & Derivatives** – Simulate calls, puts, and basic options strategies
- [ ] **Backtesting** – Test strategies against historical data
- [ ] **More Data Providers** – Polygon, Alpha Vantage, or Yahoo Finance as alternatives
- [ ] **i18n** – Internationalization for global contributors and users

---

## Contributing

We welcome contributors of all skill levels. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:

- Forking, branching, and submitting Pull Requests
- Code style and architecture
- Areas where we need help (UI/UX, APIs, financial logic)

---

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE) for details.
