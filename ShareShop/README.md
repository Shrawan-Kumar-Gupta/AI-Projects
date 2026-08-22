# ShareShop - Premium Stock Market Web Application

A modern, premium, responsive stock market analysis platform built with Next.js 14+, TypeScript, and Tailwind CSS.

## 🎯 Features

### Dashboard
- Market overview with key metrics
- Live market indices (S&P 500, Dow Jones, NASDAQ, etc.)
- Top gainers and losers
- Trending stocks by volume
- Sector performance heatmap

### Stock Explorer
- Real-time stock search
- Advanced filtering by sector, market cap, price, volume
- Watchlist management
- Favorites/bookmarking

### Individual Stock Pages
- Comprehensive company information
- Interactive charts (1D, 1W, 1M, 3M, 6M, 1Y, 5Y, MAX)
- Multiple chart types (candlestick, line, bar)
- Technical indicators (SMA, EMA, RSI, MACD, Bollinger Bands)
- Financial data (revenue, net income, cash flow, assets, liabilities)
- Company profile and competitors
- Live news feed with sentiment indicators

### Comparison Tool
- Multi-stock performance comparison
- Side-by-side metrics
- Historical performance charts

### Watchlist & Alerts
- Create multiple watchlists
- Sort and search watchlists
- Price alerts
- Volume alerts
- Percentage movement alerts

### Market Pages
- Stocks, ETFs, Mutual Funds
- Indices, Commodities
- Forex, Cryptocurrency, Bonds

### Advanced Tools
- **Screener**: Advanced filtering by multiple criteria
- **Calendar**: Earnings, dividends, IPOs, economic events
- **Portfolio Simulator**: Virtual portfolio tracking
- **Heatmap**: Visual sector and stock performance

### Admin Panel
- Manage stocks and market data
- Manage news
- Content management

## 🛠️ Technology Stack

- **Framework**: Next.js 14+
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **Charts**: Recharts, Chart.js
- **Data Fetching**: TanStack React Query
- **State Management**: Zustand
- **Tables**: TanStack Table
- **Icons**: React Icons

## 📋 Prerequisites

- Node.js 18+ or higher
- npm or yarn package manager

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### 3. Build for Production
```bash
npm run build
npm start
```

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home/Dashboard
│   ├── stocks/              # Stock pages
│   ├── watchlist/           # Watchlist pages
│   ├── comparison/          # Comparison tool
│   ├── screener/            # Screener pages
│   ├── calendar/            # Calendar pages
│   ├── markets/             # Market pages
│   ├── portfolio/           # Portfolio pages
│   └── admin/               # Admin pages
├── components/
│   ├── Layout/              # Layout components (Navbar, Sidebar)
│   ├── Dashboard/           # Dashboard components
│   ├── Stock/               # Stock-related components
│   ├── Charts/              # Chart components
│   ├── Common/              # Reusable components
│   ├── Search/              # Search components
│   ├── Watchlist/           # Watchlist components
│   └── Alerts/              # Alert components
├── hooks/                   # Custom React hooks
├── context/                 # React Context
├── services/                # API services
├── types/                   # TypeScript type definitions
├── utils/                   # Utility functions
├── stores/                  # Zustand stores
├── constants/               # Constants
├── styles/                  # Global styles
└── public/                  # Static assets

```

## 🎨 Design Features

- **Premium Dark Theme**: Modern fintech design inspired by Bloomberg, TradingView, and NASA X
- **Responsive Design**: Fully responsive for desktop, tablet, and mobile
- **Smooth Animations**: Framer Motion for fluid interactions
- **Professional Typography**: Clean, readable typography
- **Color Coded Data**: Green for gains, red for losses
- **Accessible**: Built with accessibility in mind

## 📊 API Integration

The application is structured to easily connect with multiple financial data providers:

- **Alpha Vantage**: Stock prices, technical indicators
- **Polygon.io**: Market data, options, crypto
- **Finnhub**: News, company information, technical analysis
- **Twelve Data**: Time series data, fundamentals
- **Yahoo Finance**: Historical data, dividends, splits

## 🔑 Key Configuration Files

- `tsconfig.json`: TypeScript configuration with path aliases
- `tailwind.config.ts`: Tailwind CSS with custom theme colors
- `next.config.js`: Next.js configuration
- `postcss.config.mjs`: PostCSS configuration

## 📝 Environment Variables

Create a `.env.local` file for API keys:

```env
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your_key_here
NEXT_PUBLIC_POLYGON_API_KEY=your_key_here
NEXT_PUBLIC_FINNHUB_API_KEY=your_key_here
NEXT_PUBLIC_TWELVE_DATA_API_KEY=your_key_here
```

## 🔄 Data Fetching

- **React Query**: Handles caching, background syncing, and stale-while-revalidate pattern
- **Zustand**: Lightweight state management for UI state
- **Local Storage**: Watchlists, alerts, preferences

## 📱 Responsive Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🎯 Future Enhancements

- Real-time WebSocket updates
- Advanced charting library integration
- Machine learning-based recommendations
- Social features (follow analysts, share portfolios)
- Mobile app (React Native)
- Dark/Light theme toggle
- Multi-language support
- Advanced technical analysis tools
- Options chain data
- Institutional flows

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For support, please open an issue on GitHub.

---

Built with ❤️ using Next.js and TypeScript
