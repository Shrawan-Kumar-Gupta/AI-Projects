// Stock and Market related types
export interface Stock {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  price: number;
  priceChange: number;
  priceChangePercent: number;
  volume: number;
  marketCap: number;
  peRatio?: number;
  dividendYield?: number;
  beta?: number;
  eps?: number;
  bookValue?: number;
  sharesOutstanding?: number;
  high52Week?: number;
  low52Week?: number;
  logo?: string;
  description?: string;
  website?: string;
  employees?: number;
  ceo?: string;
  headquarters?: string;
  founded?: number;
  isFavorite?: boolean;
}

export interface StockQuote {
  symbol: string;
  price: number;
  timestamp: number;
  volume: number;
  bid?: number;
  ask?: number;
  bidSize?: number;
  askSize?: number;
}

export interface ChartData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  imageUrl?: string;
  timestamp: number;
  sentiment?: 'positive' | 'negative' | 'neutral';
  stocks?: string[];
}

export interface MarketIndex {
  symbol: string;
  name: string;
  value: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

export interface Sector {
  name: string;
  change: number;
  performance: number;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  price: number;
  priceChange: number;
  priceChangePercent: number;
  addedAt: number;
}

export interface Watchlist {
  id: string;
  name: string;
  description?: string;
  stocks: WatchlistItem[];
  createdAt: number;
  updatedAt: number;
  isPublic: boolean;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  type: 'price' | 'percentage' | 'volume';
  value: number;
  condition: 'above' | 'below';
  isActive: boolean;
  createdAt: number;
  triggeredAt?: number;
}

export interface PortfolioHolding {
  id: string;
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  purchaseDate: number;
  sectorTag?: string;
}

export interface Portfolio {
  id: string;
  name: string;
  description?: string;
  holdings: PortfolioHolding[];
  totalValue: number;
  totalCost: number;
  gainLoss: number;
  gainLossPercent: number;
  createdAt: number;
  updatedAt: number;
}

export interface ComparisonMetric {
  label: string;
  value: string | number;
}

export interface FilterOptions {
  sector?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  marketCapRange?: {
    min: number;
    max: number;
  };
  volumeRange?: {
    min: number;
    max: number;
  };
  peRatioRange?: {
    min: number;
    max: number;
  };
  dividendYieldMin?: number;
  sortBy?: 'price' | 'change' | 'volume' | 'marketCap';
  sortOrder?: 'asc' | 'desc';
}

export interface ScreenerResult {
  id: string;
  name: string;
  description: string;
  filters: FilterOptions;
  stocks: Stock[];
  createdAt: number;
  isSaved: boolean;
}

export interface CalendarEvent {
  id: string;
  symbol: string;
  type: 'earnings' | 'dividend' | 'ipo' | 'economic';
  title: string;
  date: number;
  time?: string;
  description?: string;
  impact?: 'high' | 'medium' | 'low';
  forecast?: number;
  previous?: number;
  actual?: number;
}

export interface FinancialData {
  revenue: number;
  netIncome: number;
  operatingIncome: number;
  cashFlow: number;
  assets: number;
  liabilities: number;
  equity: number;
  period: string;
  fiscalYear: number;
}

export interface BalanceSheetData {
  assets: number;
  liabilities: number;
  equity: number;
  cashAndEquivalents: number;
  currentAssets: number;
  currentLiabilities: number;
  longTermDebt: number;
  period: string;
  fiscalYear: number;
}

export interface IncomeStatementData {
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  interestExpense: number;
  taxes: number;
  netIncome: number;
  eps: number;
  period: string;
  fiscalYear: number;
}

export interface CashFlowData {
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  freeCashFlow: number;
  capitalExpenditure: number;
  period: string;
  fiscalYear: number;
}

export type TimeRange = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | '5Y' | 'MAX';

export type ChartType = 'candlestick' | 'line' | 'bar';

export type TechnicalIndicator = 'SMA' | 'EMA' | 'RSI' | 'MACD' | 'BB';

export interface Competitor {
  symbol: string;
  name: string;
  sector: string;
  marketCap: number;
  peRatio: number;
  dividendYield: number;
}

export interface CompanyProfile {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  description: string;
  ceo: string;
  website: string;
  headquarters: string;
  founded: number;
  employees: number;
  competitors: Competitor[];
  marketCap: number;
  peRatio: number;
  dividendYield: number;
  beta: number;
}

// ============================================================================
// NEPSE-SPECIFIC TYPES
// ============================================================================

export interface NepseStock {
  symbol: string;
  companyName: string;
  sector: string;
  ltp: number; // Last Traded Price
  openPrice: number;
  closingPrice: number;
  highPrice: number;
  lowPrice: number;
  volume: number;
  turnover: number;
  percentChange: number;
  paidUpCapital: number;
  eps: number;
  pe: number;
  dividend: number;
  marketCap: number;
  lastUpdated: string;
  tradingStatus: 'ACTIVE' | 'HALTED' | 'CLOSED';
}

export interface NepseIndex {
  name: string;
  symbol: string;
  value: number;
  change: number;
  percentChange: number;
  previousClose: number;
  high: number;
  low: number;
  volume: number;
  updatedAt: string;
}

export interface NepseMarketData {
  totalTurnover: number;
  totalVolume: number;
  totalTradedShares: number;
  advances: number;
  declines: number;
  unchanged: number;
  marketCap: number;
  timestamp: string;
}

export interface CandleData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SectorPerformance {
  sector: string;
  performance: number;
  stockCount: number;
  totalVolume: number;
  totalTurnover: number;
  gainers: number;
  losers: number;
}

export interface TechnicalIndicatorData {
  type: 'SMA' | 'EMA' | 'RSI' | 'MACD' | 'BB';
  values: number[];
  timestamps: number[];
  period?: number;
}

export interface MarketDepth {
  symbol: string;
  bid: Array<{ price: number; quantity: number }>;
  ask: Array<{ price: number; quantity: number }>;
  timestamp: number;
}

export interface LivePrice {
  symbol: string;
  ltp: number;
  bid: number;
  ask: number;
  volume: number;
  turnover: number;
  timestamp: number;
  change: number;
  percentChange: number;
}
