'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiArrowRight, FiStar, FiTrendingUp, FiTrendingDown, FiBarChart2 } from 'react-icons/fi';
import { useNepseStock, useCandleData } from '@/hooks/useNepseLiveData';
import { useFavoritesStore, useWatchlistStore } from '@/stores/nepseStore';
import { TradingChart } from '@/components/Charts/TradingChart';
import { formatPercent } from '@/utils/formatting';

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '1d', '1w'];

export default function StockDetailPage({ params }: { params: { symbol: string } }) {
  const { symbol } = params;
  const [selectedTimeframe, setSelectedTimeframe] = useState('1h');
  const [selectedIndicators, setSelectedIndicators] = useState(['SMA20', 'SMA50', 'RSI']);

  // Data hooks
  const { data: stock, isLoading } = useNepseStock(symbol, { enableLiveUpdates: true });
  const { data: chartData, isLoading: chartLoading } = useCandleData(symbol, {
    period: selectedTimeframe,
  });

  // Store hooks
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlistStore();

  const toggleFavorite = () => {
    if (isFavorite(symbol)) {
      removeFavorite(symbol);
    } else {
      addFavorite(symbol);
    }
  };

  const toggleWatchlist = () => {
    if (isInWatchlist(symbol)) {
      removeFromWatchlist(symbol);
    } else {
      addToWatchlist(symbol);
    }
  };

  if (isLoading || !stock) {
    return (
      <motion.div
        className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="space-y-6">
          <div className="h-32 bg-dark-surface-2 rounded-lg animate-pulse" />
          <div className="h-96 bg-dark-surface-2 rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-64 bg-dark-surface-2 rounded-lg animate-pulse" />
            <div className="h-64 bg-dark-surface-2 rounded-lg animate-pulse" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header Navigation */}
      <div className="mb-8">
        <Link
          href="/stocks"
          className="flex items-center gap-2 text-brand-primary hover:text-brand-secondary mb-4 w-fit transition-colors"
        >
          <FiArrowRight className="rotate-180" size={18} />
          Back to Stocks
        </Link>
      </div>

      {/* Live Price Section */}
      <motion.div
        className="card p-8 mb-8 bg-gradient-to-r from-dark-surface to-dark-surface-2 border border-brand-primary/10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-5xl font-bold text-white">{symbol}</h1>
              <motion.button
                onClick={toggleFavorite}
                className={`p-2 rounded-lg transition-colors ${
                  isFavorite(symbol)
                    ? 'bg-warning/20 text-warning'
                    : 'bg-dark-surface hover:bg-dark-surface-2 text-dark-text-secondary'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiStar size={24} fill={isFavorite(symbol) ? 'currentColor' : 'none'} />
              </motion.button>
            </div>
            <p className="text-dark-text-secondary">{stock.companyName}</p>
            <p className="text-sm text-brand-primary font-medium mt-1">{stock.sector}</p>
          </div>

          <motion.button
            onClick={toggleWatchlist}
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              isInWatchlist(symbol)
                ? 'bg-success/20 text-success border border-success/50'
                : 'bg-brand-primary/20 text-brand-primary border border-brand-primary/50 hover:bg-brand-primary/30'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isInWatchlist(symbol) ? 'In Watchlist' : 'Add to Watchlist'}
          </motion.button>
        </div>

        {/* Price Display with Animation */}
        <motion.div
          className="flex items-baseline gap-4 mb-6"
          key={stock.ltp}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <h2 className="text-5xl font-bold text-white">
            Rs. {stock.ltp.toFixed(2)}
          </h2>
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold ${
              stock.percentChange >= 0
                ? 'bg-success/20 text-success'
                : 'bg-danger/20 text-danger'
            }`}
          >
            {stock.percentChange >= 0 ? (
              <FiTrendingUp size={20} />
            ) : (
              <FiTrendingDown size={20} />
            )}
            <span>{stock.percentChange >= 0 ? '+' : ''}{stock.percentChange.toFixed(2)}%</span>
          </div>
        </motion.div>

        {/* Key Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[
            { label: 'Open', value: stock.openPrice },
            { label: 'High', value: stock.highPrice },
            { label: 'Low', value: stock.lowPrice },
            { label: 'Volume', value: stock.volume.toLocaleString() },
            { label: 'Turnover', value: `Rs. ${(stock.turnover / 1000000).toFixed(2)}M` },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              className="p-3 bg-dark-surface-2 rounded-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              <p className="text-xs text-dark-text-secondary mb-1">{stat.label}</p>
              <p className="font-bold text-white">
                {typeof stat.value === 'number' && stat.value > 100
                  ? stat.value > 1000000
                    ? stat.value
                    : stat.value.toFixed(2)
                  : stat.value}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Chart Section */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {/* Timeframe Selector */}
        <div className="mb-4 flex gap-2 flex-wrap">
          {TIMEFRAMES.map(tf => (
            <motion.button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedTimeframe === tf
                  ? 'bg-brand-primary text-white'
                  : 'bg-dark-surface hover:bg-dark-surface-2 text-dark-text-secondary'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tf}
            </motion.button>
          ))}
        </div>

        {/* Chart */}
        {chartData && chartData.length > 0 ? (
          <TradingChart
            symbol={symbol}
            data={chartData}
            timeframe={selectedTimeframe}
            showVolume={true}
            showIndicators={true}
            indicators={selectedIndicators as any}
            title={`${symbol} - ${selectedTimeframe}`}
            height={600}
          />
        ) : chartLoading ? (
          <div className="card p-12 bg-dark-surface animate-pulse h-96 flex items-center justify-center">
            <p className="text-dark-text-secondary">Loading chart data...</p>
          </div>
        ) : (
          <div className="card p-12 bg-dark-surface h-96 flex items-center justify-center">
            <p className="text-dark-text-secondary">No chart data available</p>
          </div>
        )}
      </motion.div>

      {/* Company Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Financial Metrics */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <FiBarChart2 className="text-brand-primary" />
            Financial Metrics
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">P/E Ratio</span>
              <span className="font-bold">{stock.pe.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">EPS</span>
              <span className="font-bold">Rs. {stock.eps.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">Dividend</span>
              <span className="font-bold">
                {stock.dividend > 0 ? `${stock.dividend.toFixed(2)}%` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">Market Cap</span>
              <span className="font-bold">Rs. {(stock.marketCap / 1000).toFixed(0)}B</span>
            </div>
          </div>
        </motion.div>

        {/* Trading Information */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-bold mb-4">Trading Info</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">Paid-up Capital</span>
              <span className="font-bold">Rs. {stock.paidUpCapital}Cr</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">Status</span>
              <span className={`font-bold px-2 py-1 rounded text-xs ${
                stock.tradingStatus === 'ACTIVE'
                  ? 'bg-success/20 text-success'
                  : 'bg-danger/20 text-danger'
              }`}>
                {stock.tradingStatus}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">Last Updated</span>
              <span className="font-bold text-xs">
                {new Date(stock.lastUpdated).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Performance Summary */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-lg font-bold mb-4">Performance</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">52W High</span>
              <span className="font-bold">Rs. {stock.highPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">52W Low</span>
              <span className="font-bold">Rs. {stock.lowPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-text-secondary">Daily Change</span>
              <span className={`font-bold ${stock.percentChange >= 0 ? 'text-success' : 'text-danger'}`}>
                {stock.percentChange >= 0 ? '+' : ''}{stock.percentChange.toFixed(2)}%
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
