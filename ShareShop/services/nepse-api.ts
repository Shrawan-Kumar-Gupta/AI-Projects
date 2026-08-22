/**
 * NEPSE API Service
 * Handles all NEPSE (Nepal Stock Exchange) data fetching
 * Includes mock data for development and abstraction layer for real API integration
 */

import { NepseStock, NepseIndex, NepseMarketData, CandleData } from '@/types';

// ============================================================================
// MOCK DATA - NEPSE STOCKS
// ============================================================================

const NEPSE_SECTOR_MAP: Record<string, string> = {
  AAPL: 'BANKING',
  CCBL: 'BANKING',
  SCBL: 'BANKING',
  NABIL: 'BANKING',
  NMBCX: 'BANKING',
  HGI: 'INSURANCE',
  NLG: 'INSURANCE',
  NIC: 'INSURANCE',
  ALICL: 'INSURANCE',
  AICL: 'INSURANCE',
  NWCL: 'INSURANCE',
  EIC: 'INSURANCE',
  GBBL: 'MANUFACTURING',
  JOSHI: 'MANUFACTURING',
  NSLC: 'MANUFACTURING',
  KKHC: 'MANUFACTURING',
  KRBL: 'MANUFACTURING',
  BFC: 'FINANCIAL',
  NIBL: 'FINANCIAL',
  NICA: 'FINANCIAL',
  KMBL: 'FINANCIAL',
  SBL: 'FINANCIAL',
  BLI: 'FINANCIAL',
  WELL: 'ENERGY',
  GRDX: 'ENERGY',
  NEA: 'ENERGY',
  TRCL: 'TRADING',
  CMF1: 'TRADING',
  SALT: 'TRADING',
  MBBS: 'MICROFINANCE',
  MERO: 'MICROFINANCE',
  RMF1: 'MICROFINANCE',
};

export const createMockNepseStock = (
  symbol: string,
  index: number
): NepseStock => {
  const basePrice = 100 + index * 15;
  const volatility = 0.02 + Math.random() * 0.05;
  const change = (Math.random() - 0.45) * 10;

  return {
    symbol,
    companyName: `${symbol} Ltd.`,
    sector: NEPSE_SECTOR_MAP[symbol] || 'OTHER',
    ltp: parseFloat((basePrice + change).toFixed(2)),
    openPrice: parseFloat((basePrice - change / 2).toFixed(2)),
    closingPrice: parseFloat(basePrice.toFixed(2)),
    highPrice: parseFloat((basePrice + change + Math.random() * 5).toFixed(2)),
    lowPrice: parseFloat((basePrice + change - Math.random() * 5).toFixed(2)),
    volume: Math.floor(Math.random() * 500000) + 10000,
    turnover: Math.floor(Math.random() * 50000000) + 1000000,
    percentChange: parseFloat(change.toFixed(2)),
    paidUpCapital: Math.floor(Math.random() * 500) + 50,
    eps: parseFloat((Math.random() * 20).toFixed(2)),
    pe: parseFloat((Math.random() * 30 + 10).toFixed(2)),
    dividend: Math.random() > 0.5 ? parseFloat((Math.random() * 20).toFixed(2)) : 0,
    marketCap: Math.floor(Math.random() * 100000) + 5000,
    lastUpdated: new Date().toISOString(),
    tradingStatus: 'ACTIVE',
  };
};

const NEPSE_SYMBOLS = [
  'AAPL', 'CCBL', 'SCBL', 'NABIL', 'NMBCX',
  'HGI', 'NLG', 'NIC', 'ALICL', 'AICL',
  'GBBL', 'JOSHI', 'NSLC', 'KKHC', 'KRBL',
  'NIBL', 'NICA', 'KMBL', 'SBL', 'BLI',
  'TRCL', 'CMF1', 'SALT', 'MBBS', 'MERO',
];

export const MOCK_NEPSE_STOCKS: NepseStock[] = NEPSE_SYMBOLS.map((symbol, idx) =>
  createMockNepseStock(symbol, idx)
);

// ============================================================================
// MOCK DATA - NEPSE INDICES
// ============================================================================

export const MOCK_NEPSE_INDICES: NepseIndex[] = [
  {
    name: 'NEPSE Index',
    symbol: 'NEPSE',
    value: 4589.45,
    change: 89.23,
    percentChange: 1.99,
    previousClose: 4500.22,
    high: 4620.10,
    low: 4512.00,
    volume: 45800000,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Sensitive Index',
    symbol: 'SENSITIVE',
    value: 1089.52,
    change: 22.15,
    percentChange: 2.08,
    previousClose: 1067.37,
    high: 1105.20,
    low: 1080.00,
    volume: 15300000,
    updatedAt: new Date().toISOString(),
  },
  {
    name: 'Float Index',
    symbol: 'FLOAT',
    value: 2156.78,
    change: 45.32,
    percentChange: 2.15,
    previousClose: 2111.46,
    high: 2180.50,
    low: 2140.00,
    volume: 22400000,
    updatedAt: new Date().toISOString(),
  },
];

// ============================================================================
// MOCK DATA - MARKET OVERVIEW
// ============================================================================

export const createMockMarketData = (): NepseMarketData => {
  const advances = Math.floor(Math.random() * 10) + 5;
  const declines = Math.floor(Math.random() * 8) + 2;
  const unchanged = NEPSE_SYMBOLS.length - advances - declines;

  return {
    totalTurnover: 5234890000,
    totalVolume: 45800000,
    totalTradedShares: 8500000,
    advances,
    declines,
    unchanged,
    marketCap: 8500000000000,
    timestamp: new Date().toISOString(),
  };
};

export const MOCK_MARKET_DATA = createMockMarketData();

// ============================================================================
// CANDLESTICK DATA
// ============================================================================

export const generateCandleData = (
  symbol: string,
  period: string,
  count: number = 100
): CandleData[] => {
  const baseStock = MOCK_NEPSE_STOCKS.find(s => s.symbol === symbol);
  if (!baseStock) return [];

  const candles: CandleData[] = [];
  let currentPrice = baseStock.closingPrice;
  const now = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const timeOffset = getTimeOffset(period, i);
    const timestamp = new Date(now.getTime() - timeOffset);

    // Generate realistic OHLC
    const randomChange = (Math.random() - 0.5) * 10;
    const open = currentPrice + randomChange;
    const close = currentPrice + (Math.random() - 0.5) * 8;
    const high = Math.max(open, close) + Math.random() * 3;
    const low = Math.min(open, close) - Math.random() * 3;
    const volume = Math.floor(Math.random() * 500000) + 50000;

    candles.push({
      timestamp: timestamp.getTime(),
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });

    currentPrice = close;
  }

  return candles;
};

const getTimeOffset = (period: string, bars: number): number => {
  const msPerBar: Record<string, number> = {
    '1m': 60 * 1000,
    '5m': 5 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
    '1w': 7 * 24 * 60 * 60 * 1000,
    '1M': 30 * 24 * 60 * 60 * 1000,
  };
  return (msPerBar[period] || 60 * 1000) * bars;
};

// ============================================================================
// API FUNCTIONS - These will be replaced with real NEPSE API calls
// ============================================================================

export const fetchAllNepseStocks = async (): Promise<NepseStock[]> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Add small real-time fluctuations
  return MOCK_NEPSE_STOCKS.map(stock => ({
    ...stock,
    ltp: stock.ltp + (Math.random() - 0.5) * 2,
    percentChange: stock.percentChange + (Math.random() - 0.5) * 0.5,
    volume: stock.volume + Math.floor(Math.random() * 10000),
    lastUpdated: new Date().toISOString(),
  }));
};

export const fetchNepseStockBySymbol = async (
  symbol: string
): Promise<NepseStock | null> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  const stock = MOCK_NEPSE_STOCKS.find(s => s.symbol === symbol);
  if (!stock) return null;

  return {
    ...stock,
    ltp: stock.ltp + (Math.random() - 0.5) * 2,
    percentChange: stock.percentChange + (Math.random() - 0.5) * 0.5,
    lastUpdated: new Date().toISOString(),
  };
};

export const fetchNepseIndices = async (): Promise<NepseIndex[]> => {
  await new Promise(resolve => setTimeout(resolve, 250));
  
  return MOCK_NEPSE_INDICES.map(index => ({
    ...index,
    value: index.value + (Math.random() - 0.5) * 20,
    change: index.change + (Math.random() - 0.5) * 5,
    percentChange: index.percentChange + (Math.random() - 0.5) * 0.2,
    updatedAt: new Date().toISOString(),
  }));
};

export const fetchMarketOverview = async (): Promise<NepseMarketData> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return createMockMarketData();
};

export const fetchCandleData = async (
  symbol: string,
  period: string
): Promise<CandleData[]> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return generateCandleData(symbol, period, 100);
};

export const searchNepseStocks = async (query: string): Promise<NepseStock[]> => {
  await new Promise(resolve => setTimeout(resolve, 150));
  const normalized = query.toLowerCase();
  
  return MOCK_NEPSE_STOCKS.filter(
    stock =>
      stock.symbol.toLowerCase().includes(normalized) ||
      stock.companyName.toLowerCase().includes(normalized) ||
      stock.sector.toLowerCase().includes(normalized)
  );
};

export const getTopGainers = async (limit: number = 10): Promise<NepseStock[]> => {
  const stocks = await fetchAllNepseStocks();
  return stocks
    .sort((a, b) => b.percentChange - a.percentChange)
    .slice(0, limit);
};

export const getTopLosers = async (limit: number = 10): Promise<NepseStock[]> => {
  const stocks = await fetchAllNepseStocks();
  return stocks
    .sort((a, b) => a.percentChange - b.percentChange)
    .slice(0, limit);
};

export const getMostActive = async (limit: number = 10): Promise<NepseStock[]> => {
  const stocks = await fetchAllNepseStocks();
  return stocks
    .sort((a, b) => b.turnover - a.turnover)
    .slice(0, limit);
};

export const getStocksBySecter = async (
  sector: string
): Promise<NepseStock[]> => {
  const stocks = await fetchAllNepseStocks();
  return stocks.filter(s => s.sector === sector);
};

// ============================================================================
// REAL-TIME SIMULATION
// ============================================================================

export class NepsePriceSimulator {
  private stocks: Map<string, NepseStock> = new Map();
  private observers: Set<(stock: NepseStock) => void> = new Set();
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    MOCK_NEPSE_STOCKS.forEach(stock => {
      this.stocks.set(stock.symbol, { ...stock });
    });
  }

  subscribe(callback: (stock: NepseStock) => void): () => void {
    this.observers.add(callback);
    return () => this.observers.delete(callback);
  }

  startUpdating(symbol: string, intervalMs: number = 1000): void {
    if (this.intervals.has(symbol)) return;

    const interval = setInterval(() => {
      const stock = this.stocks.get(symbol);
      if (!stock) return;

      // Simulate realistic price movement (random walk)
      const volatility = 0.01;
      const drift = (Math.random() - 0.5) * 0.001;
      const randomShock = (Math.random() - 0.5) * volatility;

      const priceChange = stock.ltp * (drift + randomShock);
      const newPrice = Math.max(stock.lowPrice * 0.95, stock.ltp + priceChange);

      const updatedStock = {
        ...stock,
        ltp: parseFloat(newPrice.toFixed(2)),
        percentChange: parseFloat(
          (((newPrice - stock.openPrice) / stock.openPrice) * 100).toFixed(2)
        ),
        volume: stock.volume + Math.floor(Math.random() * 1000),
        lastUpdated: new Date().toISOString(),
      };

      this.stocks.set(symbol, updatedStock);
      this.observers.forEach(observer => observer(updatedStock));
    }, intervalMs);

    this.intervals.set(symbol, interval);
  }

  stopUpdating(symbol: string): void {
    const interval = this.intervals.get(symbol);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(symbol);
    }
  }

  getStock(symbol: string): NepseStock | undefined {
    return this.stocks.get(symbol);
  }

  destroy(): void {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals.clear();
    this.observers.clear();
  }
}

// ============================================================================
// SECTOR PERFORMANCE
// ============================================================================

export const getSectorPerformance = async () => {
  const stocks = await fetchAllNepseStocks();
  const sectorMap = new Map<string, NepseStock[]>();

  stocks.forEach(stock => {
    const sector = stock.sector;
    if (!sectorMap.has(sector)) {
      sectorMap.set(sector, []);
    }
    sectorMap.get(sector)!.push(stock);
  });

  const sectorPerformance = Array.from(sectorMap.entries()).map(([sector, stocks]) => {
    const avgChange =
      stocks.reduce((sum, s) => sum + s.percentChange, 0) / stocks.length;
    const totalVolume = stocks.reduce((sum, s) => sum + s.volume, 0);
    const totalTurnover = stocks.reduce((sum, s) => sum + s.turnover, 0);

    return {
      sector,
      performance: parseFloat(avgChange.toFixed(2)),
      stockCount: stocks.length,
      totalVolume,
      totalTurnover,
      gainers: stocks.filter(s => s.percentChange > 0).length,
      losers: stocks.filter(s => s.percentChange < 0).length,
    };
  });

  return sectorPerformance;
};
