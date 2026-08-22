'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiTrash2, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { useNepseStock } from '@/hooks/useNepseLiveData';
import { formatCurrency, formatPercent } from '@/utils/formatting';

interface WatchlistCardProps {
  symbol: string;
  onRemove: (symbol: string) => void;
  notes?: string;
}

export const WatchlistCard: React.FC<WatchlistCardProps> = ({ symbol, onRemove, notes }) => {
  const { data: stock, isLoading } = useNepseStock(symbol);

  if (isLoading || !stock) {
    return (
      <motion.div
        className="card p-4 h-32 bg-dark-surface animate-pulse"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
    );
  }

  const isPositive = stock.percentChange >= 0;
  const priceChangeColor = isPositive ? 'text-green-500' : 'text-red-500';
  const trendIcon = isPositive ? FiTrendingUp : FiTrendingDown;
  const TrendIcon = trendIcon;

  return (
    <motion.div
      className="card p-4 hover:bg-dark-surface/80 transition-all duration-200 cursor-pointer group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <div className="flex items-start justify-between mb-3">
        <Link href={`/stocks/${symbol}`}>
          <div className="cursor-pointer hover:opacity-80 transition">
            <h3 className="text-lg font-bold text-white">{stock.symbol}</h3>
            <p className="text-sm text-dark-text-secondary">{stock.companyName}</p>
          </div>
        </Link>
        <motion.button
          onClick={() => onRemove(symbol)}
          className="p-2 rounded-lg hover:bg-red-500/20 text-red-500 opacity-0 group-hover:opacity-100 transition-all"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiTrash2 size={18} />
        </motion.button>
      </div>

      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-xl font-bold text-white">{formatCurrency(stock.ltp)}</p>
          {notes && <p className="text-xs text-dark-text-secondary mt-1">{notes}</p>}
        </div>
        <div className={`flex items-center gap-1 ${priceChangeColor}`}>
          <TrendIcon size={18} />
          <span className="font-semibold">
            {formatPercent(stock.percentChange)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-dark-text-secondary pt-2 border-t border-dark-border">
        <div>
          <span className="text-dark-text-secondary">Volume:</span>
          <p className="text-white font-medium">{(stock.volume / 1000000).toFixed(1)}M</p>
        </div>
        <div className="text-right">
          <span className="text-dark-text-secondary">Market Cap:</span>
          <p className="text-white font-medium">
            Rs. {(stock.marketCap / 1000000000).toFixed(1)}B
          </p>
        </div>
      </div>
    </motion.div>
  );
};
