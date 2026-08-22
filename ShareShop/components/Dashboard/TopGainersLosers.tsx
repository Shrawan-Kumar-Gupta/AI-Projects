'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStocks } from '@/hooks/useStocks';
import { formatCurrency, formatPercent, formatCompactNumber, getColorForChange } from '@/utils/formatting';
import { FiTrendingUp, FiTrendingDown, FiChevronRight } from 'react-icons/fi';

type Tab = 'gainers' | 'losers';

export default function TopGainersLosers() {
  const { data: stocks, isLoading } = useStocks();
  const [activeTab, setActiveTab] = useState<Tab>('gainers');

  const gainers = stocks
    ?.sort((a, b) => b.priceChangePercent - a.priceChangePercent)
    .slice(0, 5) || [];

  const losers = stocks
    ?.sort((a, b) => a.priceChangePercent - b.priceChangePercent)
    .slice(0, 5) || [];

  const data = activeTab === 'gainers' ? gainers : losers;

  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-dark-surface-2 rounded w-40" />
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
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Top Gainers & Losers</h2>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-dark-border">
        {(['gainers', 'losers'] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-2 font-medium text-sm transition-colors relative ${
              activeTab === tab
                ? 'text-brand-primary'
                : 'text-dark-text-secondary hover:text-dark-text'
            }`}
          >
            {tab === 'gainers' ? 'Top Gainers' : 'Top Losers'}
            {activeTab === tab && (
              <motion.div
                layoutId="underline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-primary"
              />
            )}
          </button>
        ))}
      </div>

      {/* Stock List */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="space-y-3"
        >
          {data.map((stock, index) => (
            <motion.div
              key={stock.symbol}
              className="group flex items-center justify-between p-4 bg-dark-surface-2 rounded-xl hover:bg-dark-surface transition-colors cursor-pointer"
              whileHover={{ x: 5 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              {/* Left Section */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-brand-primary/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-brand-secondary">
                      {stock.symbol.slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{stock.symbol}</p>
                    <p className="text-xs text-dark-text-secondary">{stock.name}</p>
                  </div>
                </div>
              </div>

              {/* Right Section */}
              <div className="flex items-center gap-4 sm:gap-6 text-right">
                {/* Price */}
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">{formatCurrency(stock.price)}</p>
                  <p className={`text-xs font-medium ${getColorForChange(stock.priceChange)}`}>
                    {stock.priceChange > 0 ? '+' : ''}{formatCurrency(stock.priceChange)}
                  </p>
                </div>

                {/* Change Percent */}
                <div className={`flex items-center gap-1 font-bold text-sm px-2 py-1 rounded-lg ${
                  activeTab === 'gainers'
                    ? 'bg-success/10 text-success'
                    : 'bg-danger/10 text-danger'
                }`}>
                  {activeTab === 'gainers' ? (
                    <FiTrendingUp size={14} />
                  ) : (
                    <FiTrendingDown size={14} />
                  )}
                  {formatPercent(Math.abs(stock.priceChangePercent), false)}
                </div>

                {/* Arrow */}
                <FiChevronRight className="text-dark-text-secondary group-hover:text-brand-primary transition-colors" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
