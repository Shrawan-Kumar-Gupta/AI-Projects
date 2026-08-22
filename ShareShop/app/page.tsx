'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { LiveNepseMarketOverview, NepseIndicesTicker, TopGainersTicker, TopLosersTicker, MostActiveTicker } from '@/components/Dashboard/NepseMarketOverview';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

export default function Dashboard() {
  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Section */}
      <motion.div className="mb-8" variants={itemVariants}>
        <h1 className="text-4xl font-bold text-gradient mb-2">NEPSE Live Dashboard</h1>
        <p className="text-dark-text-secondary">Real-time Nepal Stock Exchange analytics and market data</p>
      </motion.div>

      {/* Quick Action Links */}
      <motion.div className="mb-8 flex gap-3 flex-wrap" variants={itemVariants}>
        {[
          { label: 'View NEPSE Live', href: '/nepse/live', icon: '📊' },
          { label: 'Sector Heatmap', href: '/nepse/heatmap', icon: '🔥' },
          { label: 'Indices Tracking', href: '/nepse/indices', icon: '📈' },
          { label: 'Stock Explorer', href: '/stocks', icon: '🔍' },
        ].map((link, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              href={link.href}
              className="flex items-center gap-2 px-4 py-2 bg-brand-primary/20 hover:bg-brand-primary/30 text-brand-primary border border-brand-primary/50 rounded-lg transition-all"
            >
              <span>{link.icon}</span>
              <span className="font-medium">{link.label}</span>
              <FiArrowRight size={16} />
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Market Overview Cards */}
      <motion.div variants={itemVariants} className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Market Overview</h2>
        <LiveNepseMarketOverview />
      </motion.div>

      {/* Market Indices Ticker */}
      <motion.div variants={itemVariants} className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Live Market Indices</h2>
        <NepseIndicesTicker />
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Top Gainers */}
        <motion.div
          variants={itemVariants}
          className="card p-6"
        >
          <h3 className="text-lg font-bold mb-4 text-success">🔝 Top Gainers</h3>
          <TopGainersTicker limit={5} />
        </motion.div>

        {/* Top Losers */}
        <motion.div
          variants={itemVariants}
          className="card p-6"
        >
          <h3 className="text-lg font-bold mb-4 text-danger">📉 Top Losers</h3>
          <TopLosersTicker limit={5} />
        </motion.div>

        {/* Most Active */}
        <motion.div
          variants={itemVariants}
          className="card p-6"
        >
          <h3 className="text-lg font-bold mb-4 text-info">⚡ Most Active</h3>
          <MostActiveTicker limit={5} />
        </motion.div>
      </div>

      {/* Footer Info */}
      <motion.div
        className="card p-4 bg-dark-surface/50 border border-brand-primary/10 text-center"
        variants={itemVariants}
      >
        <p className="text-dark-text-secondary text-sm">
          Real-time data updates every 3 seconds. Last updated:{' '}
          <span className="text-brand-primary font-semibold">
            {new Date().toLocaleTimeString()}
          </span>
        </p>
      </motion.div>
    </motion.div>
  );
}
