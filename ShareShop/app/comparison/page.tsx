'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { MOCK_STOCKS } from '@/services/api-config';
import { ComparisonColumn } from '@/components/Stock/ComparisonColumn';

export default function ComparisonPage() {
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showStockSelect, setShowStockSelect] = useState(false);

  const filteredStocks = MOCK_STOCKS.filter(
    stock =>
      (stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
      !selectedSymbols.includes(stock.symbol)
  );

  const addStock = (symbol: string) => {
    if (selectedSymbols.length < 4) {
      setSelectedSymbols([...selectedSymbols, symbol]);
      setSearchTerm('');
      if (selectedSymbols.length + 1 === 4) {
        setShowStockSelect(false);
      }
    }
  };

  const removeStock = (symbol: string) => {
    setSelectedSymbols(selectedSymbols.filter(s => s !== symbol));
  };

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">Stock Comparison</h1>
        <p className="text-dark-text-secondary">
          Compare up to 4 stocks side by side ({selectedSymbols.length}/4)
        </p>
      </div>

      {selectedSymbols.length === 0 ? (
        <motion.div
          className="card p-12 flex flex-col items-center justify-center min-h-96"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mb-4 flex items-center justify-center">
            <FiPlus size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-2">No Stocks Selected</h3>
          <p className="text-dark-text-secondary text-center max-w-md mb-6">
            Select 1-4 stocks to compare them side by side. View key metrics and financial data
            for each stock.
          </p>
          <motion.button
            onClick={() => setShowStockSelect(true)}
            className="px-6 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Select Stocks
          </motion.button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {selectedSymbols.length < 4 && (
            <div className="flex justify-end">
              <motion.button
                onClick={() => setShowStockSelect(!showStockSelect)}
                className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FiPlus size={20} />
                Add Stock
              </motion.button>
            </div>
          )}

          {showStockSelect && (
            <motion.div
              className="card p-6 mb-6"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h3 className="font-bold mb-4">Add Stock to Comparison</h3>
              <div className="relative mb-4">
                <FiSearch className="absolute left-3 top-3 text-dark-text-secondary" size={18} />
                <input
                  type="text"
                  placeholder="Search by symbol or name..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  autoFocus
                  className="w-full pl-10 pr-4 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto">
                {filteredStocks.map(stock => (
                  <motion.button
                    key={stock.symbol}
                    onClick={() => addStock(stock.symbol)}
                    className="p-3 rounded-lg bg-dark-surface hover:bg-brand-primary/20 text-left transition-all text-sm"
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="font-bold">{stock.symbol}</div>
                    <div className="text-xs opacity-75">{stock.name.split(' ')[0]}</div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          <div className={`grid gap-4 ${
            selectedSymbols.length === 2 ? 'grid-cols-2' :
            selectedSymbols.length === 3 ? 'md:grid-cols-3 grid-cols-1' :
            selectedSymbols.length === 4 ? 'md:grid-cols-4 grid-cols-1' :
            'grid-cols-1'
          }`}>
            {selectedSymbols.map((symbol, index) => (
              <motion.div
                key={symbol}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <ComparisonColumn symbol={symbol} onRemove={removeStock} />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
