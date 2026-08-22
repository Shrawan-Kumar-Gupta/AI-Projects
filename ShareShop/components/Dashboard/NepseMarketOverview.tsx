'use client';

/**
 * Live NEPSE Market Overview Component
 * Displays real-time market data with animated indicators
 */

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown, FiBarChart2 } from 'react-icons/fi';
import { useNepseLiveData, useNepseIndices, useTopGainers, useTopLosers, useMostActive } from '@/hooks/useNepseLiveData';
import { formatCompactNumber, formatPercent } from '@/utils/formatting';

interface MarketOverviewCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

const MarketOverviewCard: React.FC<MarketOverviewCardProps> = ({
  title,
  value,
  change,
  icon,
  trend,
}) => {
  const trendColor =
    trend === 'up'
      ? 'text-success'
      : trend === 'down'
      ? 'text-danger'
      : 'text-warning';

  const bgColor =
    trend === 'up'
      ? 'bg-success/10'
      : trend === 'down'
      ? 'bg-danger/10'
      : 'bg-warning/10';

  return (
    <motion.div
      className={`card p-6 ${bgColor} border border-${trend === 'up' ? 'success' : trend === 'down' ? 'danger' : 'warning'}/20`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -5 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg ${bgColor} ${trendColor}`}>{icon}</div>
      </div>

      <p className="text-dark-text-secondary text-sm font-medium mb-2">{title}</p>

      <motion.h3
        className="text-3xl font-bold text-white mb-3"
        key={value}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        {value}
      </motion.h3>

      <div className={`flex items-center gap-1 ${trendColor}`}>
        {trend === 'up' ? (
          <FiTrendingUp size={16} />
        ) : trend === 'down' ? (
          <FiTrendingDown size={16} />
        ) : null}
        <span className="text-sm font-medium">{formatPercent(change)}</span>
      </div>
    </motion.div>
  );
};

export const LiveNepseMarketOverview: React.FC = () => {
  const { data: marketData, isLoading } = useNepseLiveData();
  const { data: indices } = useNepseIndices();

  const nepseIndex = indices?.[0];

  if (isLoading || !marketData) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="card p-6 bg-dark-surface-2 animate-pulse h-32"
          />
        ))}
      </div>
    );
  }

  const cards: Array<{
    title: string;
    value: string;
    change: number;
    icon: React.ReactNode;
    trend: 'up' | 'down' | 'neutral';
  }> = [
    {
      title: 'NEPSE Index',
      value: nepseIndex?.value.toFixed(2) || '0.00',
      change: nepseIndex?.percentChange || 0,
      icon: <FiBarChart2 size={24} />,
      trend: (nepseIndex?.percentChange || 0) > 0 ? 'up' : 'down',
    },
    {
      title: 'Total Turnover',
      value: formatCompactNumber(marketData.totalTurnover),
      change: 2.5,
      icon: <FiTrendingUp size={24} />,
      trend: 'up',
    },
    {
      title: 'Advance / Decline',
      value: `${marketData.advances} / ${marketData.declines}`,
      change: marketData.advances > marketData.declines ? 1.5 : -1.5,
      icon: <FiBarChart2 size={24} />,
      trend: marketData.advances > marketData.declines ? 'up' : 'down',
    },
    {
      title: 'Total Volume',
      value: formatCompactNumber(marketData.totalVolume),
      change: 3.2,
      icon: <FiTrendingDown size={24} />,
      trend: 'down',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
        >
          <MarketOverviewCard {...card} />
        </motion.div>
      ))}
    </div>
  );
};

// ============================================================================
// MARKET INDICES TICKER
// ============================================================================

export const NepseIndicesTicker: React.FC = () => {
  const { data: indices, isLoading } = useNepseIndices();

  if (isLoading || !indices) {
    return (
      <div className="card p-6 bg-dark-surface animate-pulse h-24" />
    );
  }

  return (
    <motion.div
      className="card p-6 bg-gradient-to-r from-dark-surface to-dark-surface-2 border border-brand-primary/10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center justify-between gap-6 overflow-x-auto pb-4">
        {indices.map((index, idx) => (
          <motion.div
            key={idx}
            className="flex-shrink-0 flex items-center gap-4"
            whileHover={{ scale: 1.05 }}
          >
            <div>
              <p className="text-xs text-dark-text-secondary font-medium mb-1">
                {index.name}
              </p>
              <p className="text-lg font-bold text-white">
                {index.value.toFixed(2)}
              </p>
            </div>

            <div
              className={`text-right ${
                index.percentChange > 0 ? 'text-success' : 'text-danger'
              }`}
            >
              <div className="flex items-center gap-1">
                {index.percentChange > 0 ? (
                  <FiTrendingUp size={16} />
                ) : (
                  <FiTrendingDown size={16} />
                )}
                <span className="text-sm font-bold">
                  {Math.abs(index.percentChange).toFixed(2)}%
                </span>
              </div>
              <p className="text-xs text-dark-text-secondary">
                {index.change > 0 ? '+' : ''}{index.change.toFixed(2)}
              </p>
            </div>

            {idx < indices.length - 1 && (
              <div className="w-px h-8 bg-dark-surface-2" />
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// ============================================================================
// TOP GAINERS/LOSERS TICKER
// ============================================================================

interface QuickTickerProps {
  limit?: number;
}

export const TopGainersTicker: React.FC<QuickTickerProps> = ({ limit = 5 }) => {
  const { data: gainers, isLoading } = useTopGainers(limit);

  if (isLoading || !gainers) {
    return <div className="animate-pulse h-16" />;
  }

  return (
    <div className="space-y-2">
      {gainers.map((stock, idx) => (
        <motion.div
          key={idx}
          className="flex items-center justify-between p-3 rounded-lg bg-dark-surface-2 hover:bg-dark-surface-3 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ x: 5 }}
        >
          <div className="flex-1">
            <p className="font-bold text-white">{stock.symbol}</p>
            <p className="text-xs text-dark-text-secondary">
              Rs. {stock.ltp.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-success font-bold flex items-center gap-1">
              <FiTrendingUp size={14} />
              {stock.percentChange.toFixed(2)}%
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export const TopLosersTicker: React.FC<QuickTickerProps> = ({ limit = 5 }) => {
  const { data: losers, isLoading } = useTopLosers(limit);

  if (isLoading || !losers) {
    return <div className="animate-pulse h-16" />;
  }

  return (
    <div className="space-y-2">
      {losers.map((stock, idx) => (
        <motion.div
          key={idx}
          className="flex items-center justify-between p-3 rounded-lg bg-dark-surface-2 hover:bg-dark-surface-3 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ x: 5 }}
        >
          <div className="flex-1">
            <p className="font-bold text-white">{stock.symbol}</p>
            <p className="text-xs text-dark-text-secondary">
              Rs. {stock.ltp.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-danger font-bold flex items-center gap-1">
              <FiTrendingDown size={14} />
              {stock.percentChange.toFixed(2)}%
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export const MostActiveTicker: React.FC<QuickTickerProps> = ({ limit = 5 }) => {
  const { data: active, isLoading } = useMostActive(limit);

  if (isLoading || !active) {
    return <div className="animate-pulse h-16" />;
  }

  return (
    <div className="space-y-2">
      {active.map((stock, idx) => (
        <motion.div
          key={idx}
          className="flex items-center justify-between p-3 rounded-lg bg-dark-surface-2 hover:bg-dark-surface-3 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ x: 5 }}
        >
          <div className="flex-1">
            <p className="font-bold text-white">{stock.symbol}</p>
            <p className="text-xs text-dark-text-secondary">
              Vol: {formatCompactNumber(stock.volume)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-info font-bold">
              Rs. {stock.turnover.toFixed(0)}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default LiveNepseMarketOverview;
