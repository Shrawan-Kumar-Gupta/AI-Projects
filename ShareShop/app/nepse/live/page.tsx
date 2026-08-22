'use client';

/**
 * Live NEPSE Trading Dashboard
 * Real-time market analytics with institutional-grade UI
 */

import React from 'react';
import { motion } from 'framer-motion';
import { LiveNepseMarketOverview, NepseIndicesTicker, TopGainersTicker, TopLosersTicker, MostActiveTicker } from '@/components/Dashboard/NepseMarketOverview';
import { useNepseAllStocks } from '@/hooks/useNepseLiveData';
import { useSectorPerformance } from '@/hooks/useNepseLiveData';

export default function NepseLivePage() {
  const { data: stocks, isLoading } = useNepseAllStocks();
  const { data: sectorPerformance } = useSectorPerformance();

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">NEPSE Live</h1>
        <p className="text-dark-text-secondary">Real-time stock market analytics and trading data</p>
      </div>

      {/* Market Overview Cards */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-xl font-bold mb-4">Market Overview</h2>
        <LiveNepseMarketOverview />
      </motion.div>

      {/* Indices Ticker */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-xl font-bold mb-4">Market Indices</h2>
        <NepseIndicesTicker />
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Top Gainers */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-bold mb-4 text-success">🔝 Top Gainers</h3>
          <TopGainersTicker limit={5} />
        </motion.div>

        {/* Top Losers */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-lg font-bold mb-4 text-danger">📉 Top Losers</h3>
          <TopLosersTicker limit={5} />
        </motion.div>

        {/* Most Active */}
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-bold mb-4 text-info">⚡ Most Active</h3>
          <MostActiveTicker limit={5} />
        </motion.div>
      </div>

      {/* Sector Performance */}
      {sectorPerformance && sectorPerformance.length > 0 && (
        <motion.div
          className="card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-lg font-bold mb-4">Sector Performance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sectorPerformance.map((sector, idx) => (
              <motion.div
                key={idx}
                className={`p-4 rounded-lg border ${
                  sector.performance > 0
                    ? 'bg-success/10 border-success/30'
                    : sector.performance < 0
                    ? 'bg-danger/10 border-danger/30'
                    : 'bg-warning/10 border-warning/30'
                }`}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-white">{sector.sector}</p>
                    <p className="text-xs text-dark-text-secondary">
                      {sector.stockCount} stocks
                    </p>
                  </div>
                  <div
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      sector.performance > 0
                        ? 'bg-success/20 text-success'
                        : sector.performance < 0
                        ? 'bg-danger/20 text-danger'
                        : 'bg-warning/20 text-warning'
                    }`}
                  >
                    {sector.performance > 0 ? '+' : ''}
                    {sector.performance.toFixed(2)}%
                  </div>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-success">↑ {sector.gainers}</span>
                  <span className="text-danger">↓ {sector.losers}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
