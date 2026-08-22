'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMarketIndices } from '@/hooks/useStocks';
import { formatCurrency, formatPercent, getColorForChange } from '@/utils/formatting';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export default function MarketIndices() {
  const { data: indices, isLoading } = useMarketIndices();

  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-dark-surface-2 rounded w-32" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-dark-surface-2 rounded" />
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
      <h2 className="text-xl font-bold mb-6">Market Indices</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {indices?.map((index) => {
          const isGain = index.change >= 0;
          return (
            <motion.div
              key={index.symbol}
              className="p-4 bg-dark-surface-2 rounded-xl hover:bg-dark-surface transition-colors cursor-pointer"
              whileHover={{ y: -3 }}
            >
              {/* Name */}
              <p className="text-sm font-semibold mb-2 truncate">{index.name}</p>

              {/* Price */}
              <p className="text-lg font-bold mb-2">{index.value.toFixed(2)}</p>

              {/* Change */}
              <div className={`flex items-center gap-1 text-sm font-semibold ${getColorForChange(index.change)}`}>
                {isGain ? <FiTrendingUp size={14} /> : <FiTrendingDown size={14} />}
                <span>
                  {isGain ? '+' : ''}{index.change.toFixed(2)}
                </span>
              </div>

              {/* Change Percent */}
              <div className={`text-xs font-medium mt-1 ${getColorForChange(index.changePercent)}`}>
                {isGain ? '+' : ''}{formatPercent(index.changePercent)}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
