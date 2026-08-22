'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStocks } from '@/hooks/useStocks';
import { formatCurrency, formatPercent } from '@/utils/formatting';
import { FiSearch, FiFilter, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export default function StocksPage() {
  const { data: stocks, isLoading } = useStocks();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'price' | 'change' | 'volume'>('change');

  const filteredStocks = stocks?.filter((stock) => {
    const query = searchQuery.toLowerCase();
    return (
      stock.symbol.toLowerCase().includes(query) ||
      stock.name.toLowerCase().includes(query)
    );
  });

  const sortedStocks = filteredStocks?.sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return b.price - a.price;
      case 'change':
        return b.priceChangePercent - a.priceChangePercent;
      case 'volume':
        return b.volume - a.volume;
      default:
        return 0;
    }
  });

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">Stock Explorer</h1>
        <p className="text-dark-text-secondary">Browse and analyze all available stocks</p>
      </div>

      {/* Controls */}
      <div className="card p-4 md:p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="input px-4"
          >
            <option value="change">Sort by Change</option>
            <option value="price">Sort by Price</option>
            <option value="volume">Sort by Volume</option>
          </select>
        </div>
      </div>

      {/* Stocks List */}
      <div className="card p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left py-3 px-4 font-semibold text-sm">Symbol</th>
                <th className="text-left py-3 px-4 font-semibold text-sm">Name</th>
                <th className="text-right py-3 px-4 font-semibold text-sm">Price</th>
                <th className="text-right py-3 px-4 font-semibold text-sm">Change</th>
                <th className="text-right py-3 px-4 font-semibold text-sm hidden sm:table-cell">Volume</th>
                <th className="text-right py-3 px-4 font-semibold text-sm hidden md:table-cell">Market Cap</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="border-b border-dark-border animate-pulse">
                      <td className="py-3 px-4">
                        <div className="h-4 bg-dark-surface-2 rounded w-12" />
                      </td>
                      <td className="py-3 px-4">
                        <div className="h-4 bg-dark-surface-2 rounded w-32" />
                      </td>
                      <td className="py-3 px-4">
                        <div className="h-4 bg-dark-surface-2 rounded w-16 ml-auto" />
                      </td>
                      <td className="py-3 px-4">
                        <div className="h-4 bg-dark-surface-2 rounded w-16 ml-auto" />
                      </td>
                    </tr>
                  ))
              ) : sortedStocks?.length ? (
                sortedStocks.map((stock) => (
                  <motion.tr
                    key={stock.symbol}
                    className="border-b border-dark-border hover:bg-dark-surface-2 cursor-pointer transition-colors"
                    whileHover={{ backgroundColor: 'rgba(26, 31, 58, 0.6)' }}
                  >
                    <td className="py-4 px-4 font-bold">{stock.symbol}</td>
                    <td className="py-4 px-4">{stock.name}</td>
                    <td className="py-4 px-4 text-right font-semibold">
                      {formatCurrency(stock.price)}
                    </td>
                    <td className={`py-4 px-4 text-right font-bold ${
                      stock.priceChangePercent >= 0 ? 'text-success' : 'text-danger'
                    }`}>
                      {stock.priceChangePercent >= 0 ? '+' : ''}{formatPercent(stock.priceChangePercent, false)}
                    </td>
                    <td className="py-4 px-4 text-right hidden sm:table-cell text-dark-text-secondary">
                      {(stock.volume / 1e6).toFixed(1)}M
                    </td>
                    <td className="py-4 px-4 text-right hidden md:table-cell text-dark-text-secondary">
                      {(stock.marketCap / 1e12).toFixed(2)}T
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-dark-text-secondary">
                    No stocks found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
