'use client';

/**
 * Advanced Trading Chart Component
 * TradingView-style candlestick charts with technical indicators
 */

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  ComposedChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
} from 'recharts';
import { CandleData } from '@/types';
import {
  calculateAllIndicators,
  extractClosePrices,
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculatePivotPoints,
} from '@/utils/indicators';

interface TradingChartProps {
  symbol: string;
  data: CandleData[];
  timeframe?: string;
  showVolume?: boolean;
  showIndicators?: boolean;
  indicators?: Array<'SMA20' | 'SMA50' | 'EMA12' | 'EMA26' | 'RSI' | 'MACD' | 'BB'>;
  height?: number;
  title?: string;
}

// Chart colors
const COLORS = {
  up: '#10b981', // Green for bullish
  down: '#ef4444', // Red for bearish
  sma20: '#3b82f6', // Blue
  sma50: '#f59e0b', // Amber
  ema12: '#8b5cf6', // Purple
  ema26: '#ec4899', // Pink
  volume: '#6366f1',
  gridline: '#374151',
};

interface PreparedCandle extends CandleData {
  range: number;
  color: string;
  wickColor: string;
}

export const TradingChart: React.FC<TradingChartProps> = ({
  symbol,
  data,
  timeframe = '1h',
  showVolume = true,
  showIndicators = true,
  indicators = ['SMA20', 'SMA50', 'RSI'],
  height = 600,
  title,
}) => {
  const [selectedIndicators, setSelectedIndicators] = useState<typeof indicators>(
    indicators
  );

  // Prepare chart data with indicators
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const prices = extractClosePrices(data);
    const allIndicators = calculateAllIndicators(data);

    const prepared: any[] = data.map((candle, idx) => ({
      timestamp: new Date(candle.timestamp).toLocaleTimeString(),
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume,

      // Technical indicators
      sma20: allIndicators.sma20[idx],
      sma50: allIndicators.sma50[idx],
      ema12: allIndicators.ema12[idx],
      ema26: allIndicators.ema26[idx],
      rsi: allIndicators.rsi[idx],
      macd: allIndicators.macd.macd[idx],
      signal: allIndicators.macd.signal[idx],
      histogram: allIndicators.macd.histogram[idx],
      bb_upper: allIndicators.bollingerBands.upper[idx],
      bb_middle: allIndicators.bollingerBands.middle[idx],
      bb_lower: allIndicators.bollingerBands.lower[idx],

      // Candle properties
      color: candle.close >= candle.open ? COLORS.up : COLORS.down,
    }));

    return prepared;
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="card p-8 flex items-center justify-center bg-dark-surface">
        <p className="text-dark-text-secondary">No chart data available</p>
      </div>
    );
  }

  return (
    <motion.div
      className="card p-6 bg-dark-surface"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">
            {title || `${symbol} - ${timeframe}`}
          </h3>
          <p className="text-sm text-dark-text-secondary">
            {data.length} candles
          </p>
        </div>

        {/* Indicator Toggle */}
        {showIndicators && (
          <div className="flex gap-2 flex-wrap">
            {['SMA20', 'SMA50', 'EMA12', 'EMA26', 'RSI', 'MACD', 'BB'].map(indicator => (
              <motion.button
                key={indicator}
                onClick={() => {
                  setSelectedIndicators(prev =>
                    prev.includes(indicator as any)
                      ? prev.filter(i => i !== indicator)
                      : [...prev, indicator as any]
                  );
                }}
                className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                  selectedIndicators.includes(indicator as any)
                    ? 'bg-brand-primary text-white'
                    : 'bg-dark-surface-2 text-dark-text-secondary hover:bg-dark-surface-3'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {indicator}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Main Price Chart */}
      <div className="mb-4 bg-dark-bg rounded-lg p-4">
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridline} />
            <XAxis
              dataKey="timestamp"
              stroke={COLORS.gridline}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />
            <YAxis stroke={COLORS.gridline} tick={{ fill: '#9ca3af', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1f35',
                border: `1px solid ${COLORS.gridline}`,
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#fff' }}
              cursor={{ stroke: COLORS.gridline, strokeDasharray: '3 3' }}
            />

            {/* Candlesticks (rendered as composite bars) */}
            <Bar
              dataKey="open"
              fill={COLORS.up}
              isAnimationActive={false}
              shape={<CandleStick />}
            />

            {/* Moving Averages */}
            {selectedIndicators.includes('SMA20') && (
              <Line
                type="monotone"
                dataKey="sma20"
                stroke={COLORS.sma20}
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
                name="SMA 20"
              />
            )}
            {selectedIndicators.includes('SMA50') && (
              <Line
                type="monotone"
                dataKey="sma50"
                stroke={COLORS.sma50}
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
                name="SMA 50"
              />
            )}
            {selectedIndicators.includes('EMA12') && (
              <Line
                type="monotone"
                dataKey="ema12"
                stroke={COLORS.ema12}
                dot={false}
                strokeWidth={2}
                strokeDasharray="5 5"
                isAnimationActive={false}
                name="EMA 12"
              />
            )}
            {selectedIndicators.includes('EMA26') && (
              <Line
                type="monotone"
                dataKey="ema26"
                stroke={COLORS.ema26}
                dot={false}
                strokeWidth={2}
                strokeDasharray="5 5"
                isAnimationActive={false}
                name="EMA 26"
              />
            )}

            {/* Bollinger Bands */}
            {selectedIndicators.includes('BB') && (
              <>
                <Line
                  type="monotone"
                  dataKey="bb_upper"
                  stroke={COLORS.sma20}
                  dot={false}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  isAnimationActive={false}
                  name="BB Upper"
                />
                <Line
                  type="monotone"
                  dataKey="bb_lower"
                  stroke={COLORS.sma20}
                  dot={false}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  isAnimationActive={false}
                  name="BB Lower"
                />
              </>
            )}

            <Legend />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Chart */}
      {showVolume && (
        <div className="mb-4 bg-dark-bg rounded-lg p-4">
          <ResponsiveContainer width="100%" height={100}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridline} />
              <XAxis dataKey="timestamp" stroke={COLORS.gridline} height={0} />
              <YAxis stroke={COLORS.gridline} width={40} />
              <Bar dataKey="volume" fill={COLORS.volume} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* RSI Indicator */}
      {selectedIndicators.includes('RSI') && (
        <div className="mb-4 bg-dark-bg rounded-lg p-4">
          <ResponsiveContainer width="100%" height={100}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridline} />
              <XAxis dataKey="timestamp" stroke={COLORS.gridline} height={0} />
              <YAxis stroke={COLORS.gridline} width={40} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1f35',
                  border: `1px solid ${COLORS.gridline}`,
                }}
              />
              <Line
                type="monotone"
                dataKey="rsi"
                stroke={COLORS.ema12}
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
              />
              {/* Overbought/Oversold levels */}
              <Line
                type="monotone"
                dataKey={() => 70}
                stroke={COLORS.down}
                dot={false}
                strokeDasharray="3 3"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey={() => 30}
                stroke={COLORS.up}
                dot={false}
                strokeDasharray="3 3"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* MACD Indicator */}
      {selectedIndicators.includes('MACD') && (
        <div className="bg-dark-bg rounded-lg p-4">
          <ResponsiveContainer width="100%" height={100}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gridline} />
              <XAxis dataKey="timestamp" stroke={COLORS.gridline} height={0} />
              <YAxis stroke={COLORS.gridline} width={40} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1f35',
                  border: `1px solid ${COLORS.gridline}`,
                }}
              />
              <Bar
                dataKey="histogram"
                fill={COLORS.up}
                isAnimationActive={false}
              >
                {chartData.map((entry: any, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.histogram > 0 ? COLORS.up : COLORS.down}
                  />
                ))}
              </Bar>
              <Line
                type="monotone"
                dataKey="macd"
                stroke={COLORS.ema12}
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="signal"
                stroke={COLORS.sma50}
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
};

// ============================================================================
// CANDLESTICK SHAPE COMPONENT
// ============================================================================

interface CandleStickProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: any;
}

const CandleStick: React.FC<CandleStickProps> = ({
  x = 0,
  y = 0,
  width = 10,
  height = 200,
  payload,
}) => {
  if (!payload) return null;

  const { open, high, low, close } = payload;

  // Normalize values to pixel coordinates
  const candleWidth = Math.max(width * 0.6, 4);
  const wickWidth = 1;

  const openY = y + height - ((open - low) / (high - low)) * height;
  const closeY = y + height - ((close - low) / (high - low)) * height;
  const highY = y;
  const lowY = y + height;

  const color = close >= open ? COLORS.up : COLORS.down;

  return (
    <g>
      {/* Wick */}
      <line
        x1={x + width / 2}
        y1={highY}
        x2={x + width / 2}
        y2={lowY}
        stroke={color}
        strokeWidth={wickWidth}
      />
      {/* Body */}
      <rect
        x={x + (width - candleWidth) / 2}
        y={Math.min(openY, closeY)}
        width={candleWidth}
        height={Math.abs(closeY - openY) || 1}
        fill={color}
        stroke={color}
      />
    </g>
  );
};

export default TradingChart;
