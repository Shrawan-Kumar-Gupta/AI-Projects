'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { MOCK_STOCKS } from '@/services/api-config';

interface AddWatchlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (symbol: string, notes?: string) => void;
  excludeSymbols?: string[];
}

export const AddWatchlistModal: React.FC<AddWatchlistModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  excludeSymbols = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState('');

  const filteredStocks = MOCK_STOCKS.filter(
    stock =>
      (stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
      !excludeSymbols.includes(stock.symbol)
  );

  const handleAdd = () => {
    if (selectedSymbol) {
      onAdd(selectedSymbol, notes || undefined);
      setSearchTerm('');
      setNotes('');
      setSelectedSymbol('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="card p-6 w-full max-w-md max-h-96 flex flex-col"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold mb-4">Add to Watchlist</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium text-dark-text-secondary mb-2">
            Search Stock
          </label>
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-dark-text-secondary" size={18} />
            <input
              type="text"
              placeholder="Search by symbol or name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </div>
        </div>

        <div className="mb-4 flex-1 overflow-y-auto">
          <div className="space-y-2">
            {filteredStocks.slice(0, 8).map(stock => (
              <motion.button
                key={stock.symbol}
                onClick={() => setSelectedSymbol(stock.symbol)}
                className={`w-full p-3 rounded-lg text-left transition-all ${
                  selectedSymbol === stock.symbol
                    ? 'bg-brand-primary text-white'
                    : 'bg-dark-surface hover:bg-dark-surface/80'
                }`}
                whileHover={{ x: 4 }}
              >
                <div className="font-bold">{stock.symbol}</div>
                <div className="text-sm opacity-75">{stock.name}</div>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-dark-text-secondary mb-2">
            Notes (Optional)
          </label>
          <textarea
            placeholder="Add personal notes..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full p-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none h-20"
          />
        </div>

        <div className="flex gap-3">
          <motion.button
            onClick={onClose}
            className="flex-1 py-2 px-4 rounded-lg bg-dark-surface hover:bg-dark-surface/80 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Cancel
          </motion.button>
          <motion.button
            onClick={handleAdd}
            disabled={!selectedSymbol}
            className="flex-1 py-2 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium flex items-center justify-center gap-2"
            whileHover={{ scale: !selectedSymbol ? 1 : 1.02 }}
            whileTap={{ scale: !selectedSymbol ? 1 : 0.98 }}
          >
            <FiPlus size={18} />
            Add
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
