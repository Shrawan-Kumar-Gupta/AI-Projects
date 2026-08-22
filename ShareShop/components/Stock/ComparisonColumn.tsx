'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiX, FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';
import { useNepseStock } from '@/hooks/useNepseLiveData';
import { formatCurrency, formatPercent } from '@/utils/formatting';

interface ComparisonColumnProps {
  symbol: string;
  onRemove: (symbol: string) => void;
}

export const ComparisonColumn: React.FC<ComparisonColumnProps> = ({ symbol, onRemove }) => {
  const { data: stock, isLoading } = useNepseStock(symbol);

  if (isLoading || !stock) {
    return (
      <div className="card p-6 bg-dark-surface animate-pulse min-h-96">
        <div className="h-8 bg-dark-border rounded mb-4" />
        <div className="space-y-3">
          {Array(10)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="h-4 bg-dark-border rounded" />
            ))}
        </div>
      </div>
    );
  }

  const isPositive = stock.percentChange >= 0;

  return (
    <motion.div
      className="card p-6 relative"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <motion.button
        onClick={() => onRemove(symbol)}
        className="absolute top-4 right-4 p-2 rounded-lg hover:bg-red-500/20 text-red-500 transition-all"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <FiX size={20} />
      </motion.button>

      <Link href={`/stocks/${symbol}`}>
        <div className="cursor-pointer hover:opacity-80 transition mb-6 pr-8">
          <h3 className="text-2xl font-bold text-gradient">{stock.symbol}</h3>
          <p className="text-dark-text-secondary">{stock.companyName}</p>
          <p className="text-sm text-dark-text-secondary mt-1">{stock.sector}</p>
        </div>
      </Link>

      <div className={`text-3xl font-bold mb-2 ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
        {formatCurrency(stock.ltp)}
      </div>

      <div className={`flex items-center gap-2 mb-6 ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
        {isPositive ? <FiArrowUpRight size={20} /> : <FiArrowDownRight size={20} />}
        <span className="font-bold">{formatPercent(stock.percentChange)}</span>
      </div>

      <div className="space-y-4 pt-6 border-t border-dark-border">
        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">Market Cap</span>
          <span className="font-bold">Rs. {(stock.marketCap / 1000000000).toFixed(2)}B</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">P/E Ratio</span>
          <span className="font-bold">{stock.pe.toFixed(2)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">Dividend</span>
          <span className="font-bold">{formatPercent(stock.dividend)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">Volume</span>
          <span className="font-bold">{(stock.volume / 1000000).toFixed(1)}M</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">EPS</span>
          <span className="font-bold">{formatCurrency(stock.eps)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">Open Price</span>
          <span className="font-bold">{formatCurrency(stock.openPrice)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">High Price</span>
          <span className="font-bold">{formatCurrency(stock.highPrice)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">Low Price</span>
          <span className="font-bold">{formatCurrency(stock.lowPrice)}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-dark-text-secondary">Paid Up Capital</span>
          <span className="font-bold">Rs. {stock.paidUpCapital.toFixed(2)}M</span>
        </div>
      </div>
    </motion.div>
  );
};
