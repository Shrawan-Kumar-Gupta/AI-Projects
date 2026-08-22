/**
 * Technical Indicators
 * RSI, MACD, EMA, SMA, Bollinger Bands calculations
 */

import { CandleData } from '@/types';

// ============================================================================
// MOVING AVERAGES
// ============================================================================

/**
 * Simple Moving Average (SMA)
 */
export const calculateSMA = (prices: number[], period: number): number[] => {
  const sma: number[] = [];

  for (let i = 0; i <= prices.length - period; i++) {
    const slice = prices.slice(i, i + period);
    const sum = slice.reduce((a, b) => a + b, 0);
    sma.push(sum / period);
  }

  // Pad with NaN for beginning values
  return Array(period - 1)
    .fill(NaN)
    .concat(sma);
};

/**
 * Exponential Moving Average (EMA)
 */
export const calculateEMA = (prices: number[], period: number): number[] => {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // First EMA is simple moving average
  const firstSMA = prices.slice(0, period).reduce((a, b) => a + b) / period;
  ema.push(firstSMA);

  for (let i = period; i < prices.length; i++) {
    const prevEMA = ema[ema.length - 1];
    const currentEMA = (prices[i] - prevEMA) * multiplier + prevEMA;
    ema.push(currentEMA);
  }

  // Pad with NaN for beginning values
  return Array(period - 1)
    .fill(NaN)
    .concat(ema);
};

// ============================================================================
// RSI - RELATIVE STRENGTH INDEX
// ============================================================================

export const calculateRSI = (prices: number[], period: number = 14): number[] => {
  const rsi: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  // Calculate gains and losses
  for (let i = 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }

  // First RSI
  const firstAvgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  const firstAvgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  let avgGain = firstAvgGain;
  let avgLoss = firstAvgLoss;

  for (let i = 0; i < period; i++) {
    rsi.push(NaN);
  }

  // Calculate RSI for remaining values
  for (let i = period; i < prices.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;

    const rs = avgGain / avgLoss;
    const rsiValue = 100 - 100 / (1 + rs);
    rsi.push(isFinite(rsiValue) ? rsiValue : 50);
  }

  return rsi;
};

// ============================================================================
// MACD - MOVING AVERAGE CONVERGENCE DIVERGENCE
// ============================================================================

export interface MACDData {
  macd: number[];
  signal: number[];
  histogram: number[];
}

export const calculateMACD = (
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDData => {
  const ema12 = calculateEMA(prices, fastPeriod);
  const ema26 = calculateEMA(prices, slowPeriod);

  // Calculate MACD line
  const macd: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (isNaN(ema12[i]) || isNaN(ema26[i])) {
      macd.push(NaN);
    } else {
      macd.push(ema12[i] - ema26[i]);
    }
  }

  // Calculate signal line (EMA of MACD)
  const macdWithoutNaN = macd.filter(v => !isNaN(v));
  const signalFull = calculateEMA(macdWithoutNaN, signalPeriod);
  const signal: number[] = Array(macd.length - signalFull.length)
    .fill(NaN)
    .concat(signalFull);

  // Calculate histogram
  const histogram: number[] = [];
  for (let i = 0; i < macd.length; i++) {
    if (isNaN(macd[i]) || isNaN(signal[i])) {
      histogram.push(NaN);
    } else {
      histogram.push(macd[i] - signal[i]);
    }
  }

  return { macd, signal, histogram };
};

// ============================================================================
// BOLLINGER BANDS
// ============================================================================

export interface BollingerBands {
  upper: number[];
  middle: number[];
  lower: number[];
}

export const calculateBollingerBands = (
  prices: number[],
  period: number = 20,
  stdDev: number = 2
): BollingerBands => {
  const sma = calculateSMA(prices, period);
  const upper: number[] = [];
  const middle: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      middle.push(NaN);
      lower.push(NaN);
    } else {
      const slice = prices.slice(i - period + 1, i + 1);
      const avg = slice.reduce((a, b) => a + b, 0) / period;
      const variance =
        slice.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / period;
      const std = Math.sqrt(variance);

      middle.push(avg);
      upper.push(avg + std * stdDev);
      lower.push(avg - std * stdDev);
    }
  }

  return { upper, middle, lower };
};

// ============================================================================
// FROM CANDLESTICK DATA
// ============================================================================

/**
 * Extract close prices from candlestick data
 */
export const extractClosePrices = (candles: CandleData[]): number[] => {
  return candles.map(c => c.close);
};

/**
 * Calculate all indicators from candlestick data
 */
export interface AllIndicators {
  sma20: number[];
  sma50: number[];
  ema12: number[];
  ema26: number[];
  rsi: number[];
  macd: MACDData;
  bollingerBands: BollingerBands;
}

export const calculateAllIndicators = (candles: CandleData[]): AllIndicators => {
  const prices = extractClosePrices(candles);

  return {
    sma20: calculateSMA(prices, 20),
    sma50: calculateSMA(prices, 50),
    ema12: calculateEMA(prices, 12),
    ema26: calculateEMA(prices, 26),
    rsi: calculateRSI(prices, 14),
    macd: calculateMACD(prices),
    bollingerBands: calculateBollingerBands(prices),
  };
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Format indicator values for display
 */
export const formatIndicatorValue = (value: number | null, decimals: number = 2): string => {
  if (value === null || isNaN(value)) return '-';
  return value.toFixed(decimals);
};

/**
 * Get signal strength for RSI
 */
export const getRSISignal = (rsi: number): 'overbought' | 'oversold' | 'neutral' => {
  if (rsi > 70) return 'overbought';
  if (rsi < 30) return 'oversold';
  return 'neutral';
};

/**
 * Get signal strength for MACD
 */
export const getMACDSignal = (macd: number, signal: number, histogram: number): 'bullish' | 'bearish' | 'neutral' => {
  if (histogram > 0 && macd > signal) return 'bullish';
  if (histogram < 0 && macd < signal) return 'bearish';
  return 'neutral';
};

/**
 * Check if price is in Bollinger Bands
 */
export const getPriceBBPosition = (
  price: number,
  upper: number,
  middle: number,
  lower: number
): 'above' | 'within' | 'below' => {
  if (price > upper) return 'above';
  if (price < lower) return 'below';
  return 'within';
};

/**
 * Calculate pivot points (support/resistance)
 */
export interface PivotPoints {
  p: number; // Pivot
  s1: number; // Support 1
  s2: number; // Support 2
  r1: number; // Resistance 1
  r2: number; // Resistance 2
}

export const calculatePivotPoints = (
  high: number,
  low: number,
  close: number
): PivotPoints => {
  const p = (high + low + close) / 3;
  const s1 = 2 * p - high;
  const s2 = p - (high - low);
  const r1 = 2 * p - low;
  const r2 = p + (high - low);

  return { p, s1, s2, r1, r2 };
};

/**
 * Calculate support and resistance levels
 */
export const calculateSupportResistance = (
  candles: CandleData[],
  period: number = 20
): { support: number; resistance: number } => {
  const lows = candles.slice(-period).map(c => c.low);
  const highs = candles.slice(-period).map(c => c.high);

  const support = Math.min(...lows);
  const resistance = Math.max(...highs);

  return { support, resistance };
};
