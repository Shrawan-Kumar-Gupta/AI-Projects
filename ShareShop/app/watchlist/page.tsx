'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';
import { useWatchlistStore } from '@/stores/nepseStore';
import { useNepseAllStocks } from '@/hooks/useNepseLiveData';
import { WatchlistCard } from '@/components/Watchlist/WatchlistCard';
import { AddWatchlistModal } from '@/components/Watchlist/AddWatchlistModal';

export default function WatchlistPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { items, addToWatchlist, removeFromWatchlist } = useWatchlistStore();
  const { data: allStocks } = useNepseAllStocks();

  const excludeSymbols = items.map(item => item.symbol);

  const handleAddToWatchlist = (symbol: string, notes?: string) => {
    addToWatchlist(symbol, notes);
  };

  const handleRemoveFromWatchlist = (symbol: string) => {
    removeFromWatchlist(symbol);
  };

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-2">My Watchlist</h1>
          <p className="text-dark-text-secondary">Monitor {items.length} stock{items.length !== 1 ? 's' : ''}</p>
        </div>
        <motion.button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiPlus size={20} />
          Add Stock
        </motion.button>
      </div>

      {items.length === 0 ? (
        <motion.div
          className="card p-12 flex flex-col items-center justify-center min-h-96"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mb-4 flex items-center justify-center">
            <FiX size={32} className="opacity-50" />
          </div>
          <h3 className="text-2xl font-bold mb-2">Empty Watchlist</h3>
          <p className="text-dark-text-secondary text-center max-w-md mb-6">
            You haven't added any stocks to your watchlist yet. Click "Add Stock" to start monitoring your favorite companies.
          </p>
          <motion.button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Add Your First Stock
          </motion.button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, index) => (
            <motion.div
              key={item.symbol}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <WatchlistCard
                symbol={item.symbol}
                notes={item.notes}
                onRemove={handleRemoveFromWatchlist}
              />
            </motion.div>
          ))}
        </div>
      )}

      <AddWatchlistModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddToWatchlist}
        excludeSymbols={excludeSymbols}
      />
    </motion.div>
  );
}
