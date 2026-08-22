'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useStocks } from '@/hooks/useStocks';
import { formatCurrency, formatCompactNumber, formatPercent, getColorForChange } from '@/utils/formatting';
import { FiTrendingUp, FiStar } from 'react-icons/fi';

export default function TrendingStocks() {
  const { data: stocks, isLoading } = useStocks();

  const trending = stocks
    ?.sort((a, b) => b.volume - a.volume)
    .slice(0, 5) || [];

  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-dark-surface-2 rounded w-32" />
          <div className="space-y-3">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-16 bg-dark-surface-2 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Trending Stocks</h2>
        <FiTrendingUp className="text-brand-secondary" size={20} />
      </div>

      <div className="space-y-3">
        {trending.map((stock, index) => (
          <motion.div
            key={stock.symbol}
            className="group relative p-4 bg-dark-surface-2 rounded-xl hover:bg-dark-surface transition-colors cursor-pointer overflow-hidden"
            whileHover={{ x: 5 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/0 via-brand-primary/5 to-brand-secondary/0 opacity-0 group-hover:opacity-100 transition-opacity" />

            {/* Content */}
            <div className="relative">
              {/* Top row - Symbol and Star */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-sm">{stock.symbol}</p>
                  <p className="text-xs text-dark-text-secondary truncate">{stock.name}</p>
                </div>
                <button className="p-1 hover:bg-dark-surface rounded-lg transition-colors">
                  <FiStar size={16} className="text-dark-text-secondary hover:text-brand-secondary" />
                </button>
              </div>

              {/* Bottom row - Price and Change */}
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{formatCurrency(stock.price)}</p>
                <div className={`text-xs font-bold px-2 py-1 rounded ${
                  stock.priceChangePercent >= 0
                    ? 'bg-success/20 text-success'
                    : 'bg-danger/20 text-danger'
                }`}>
                  {stock.priceChangePercent >= 0 ? '+' : ''}{formatPercent(stock.priceChangePercent, false)}
                </div>
              </div>

              {/* Volume bar */}
              <div className="mt-3 h-1 bg-dark-surface rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary"
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
