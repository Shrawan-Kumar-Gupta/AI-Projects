'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiEdit2, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { usePortfolioStore, PortfolioPosition } from '@/stores/nepseStore';
import { useNepseStock } from '@/hooks/useNepseLiveData';
import { MOCK_STOCKS } from '@/services/api-config';
import { formatCurrency, formatPercent } from '@/utils/formatting';

const PortfolioPage: React.FC = () => {
  const [isAddingPosition, setIsAddingPosition] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [notes, setNotes] = useState('');
  const { positions, addPosition, removePosition } = usePortfolioStore();

  const handleAddPosition = () => {
    if (selectedSymbol && quantity && buyPrice) {
      const newPosition: PortfolioPosition = {
        symbol: selectedSymbol,
        quantity: parseFloat(quantity),
        buyPrice: parseFloat(buyPrice),
        buyDate: Date.now(),
        notes: notes || undefined,
      };
      addPosition(newPosition);
      setSelectedSymbol('');
      setQuantity('');
      setBuyPrice('');
      setNotes('');
      setIsAddingPosition(false);
    }
  };

  const totalInvested = positions.reduce((sum, pos) => sum + pos.quantity * pos.buyPrice, 0);

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-2">Portfolio Simulator</h1>
          <p className="text-dark-text-secondary">Track and simulate your virtual portfolio</p>
        </div>
        <motion.button
          onClick={() => setIsAddingPosition(!isAddingPosition)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiPlus size={20} />
          Add Position
        </motion.button>
      </div>

      {isAddingPosition && (
        <motion.div
          className="card p-6 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3 className="text-lg font-bold mb-4">Add New Position</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-dark-text-secondary mb-2">
                Stock Symbol
              </label>
              <select
                value={selectedSymbol}
                onChange={e => setSelectedSymbol(e.target.value)}
                className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="">Select a stock...</option>
                {MOCK_STOCKS.map(stock => (
                  <option key={stock.symbol} value={stock.symbol}>
                    {stock.symbol} - {stock.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-text-secondary mb-2">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder="Number of shares"
                className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-text-secondary mb-2">
                Buy Price
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={buyPrice}
                onChange={e => setBuyPrice(e.target.value)}
                placeholder="Price per share"
                className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-text-secondary mb-2">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Add notes..."
                className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <motion.button
              onClick={() => setIsAddingPosition(false)}
              className="flex-1 py-2 px-4 rounded-lg bg-dark-surface hover:bg-dark-surface/80 transition-colors"
              whileHover={{ scale: 1.02 }}
            >
              Cancel
            </motion.button>
            <motion.button
              onClick={handleAddPosition}
              disabled={!selectedSymbol || !quantity || !buyPrice}
              className="flex-1 py-2 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary/80 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
              whileHover={{ scale: 1.02 }}
            >
              Add Position
            </motion.button>
          </div>
        </motion.div>
      )}

      {positions.length === 0 ? (
        <motion.div
          className="card p-12 flex flex-col items-center justify-center min-h-96"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mb-4 flex items-center justify-center">
            <FiPlus size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-2">No Positions</h3>
          <p className="text-dark-text-secondary text-center max-w-md mb-6">
            Your portfolio is empty. Click "Add Position" to start building your virtual portfolio.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <p className="text-dark-text-secondary text-sm mb-2">Total Invested</p>
              <p className="text-3xl font-bold text-gradient">{formatCurrency(totalInvested)}</p>
            </motion.div>
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <p className="text-dark-text-secondary text-sm mb-2">Positions</p>
              <p className="text-3xl font-bold text-gradient">{positions.length}</p>
            </motion.div>
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-dark-text-secondary text-sm mb-2">Avg Cost Per Share</p>
              <p className="text-3xl font-bold text-gradient">
                {formatCurrency(totalInvested / positions.reduce((sum, p) => sum + p.quantity, 0))}
              </p>
            </motion.div>
          </div>

          {/* Positions Table */}
          <motion.div
            className="card p-6 overflow-x-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-border">
                  <th className="text-left py-3 px-4 font-bold text-dark-text-secondary">Symbol</th>
                  <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Quantity</th>
                  <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Buy Price</th>
                  <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Current Price</th>
                  <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Total Cost</th>
                  <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Current Value</th>
                  <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Gain/Loss</th>
                  <th className="text-center py-3 px-4 font-bold text-dark-text-secondary">Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position, index) => (
                  <PortfolioRow
                    key={position.symbol}
                    position={position}
                    index={index}
                    onRemove={removePosition}
                  />
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

interface PortfolioRowProps {
  position: PortfolioPosition;
  index: number;
  onRemove: (symbol: string) => void;
}

const PortfolioRow: React.FC<PortfolioRowProps> = ({ position, index, onRemove }) => {
  const { data: stock, isLoading } = useNepseStock(position.symbol);

  if (isLoading || !stock) {
    return (
      <tr className="border-b border-dark-border animate-pulse">
        <td colSpan={8} className="py-3 px-4">
          <div className="h-4 bg-dark-border rounded" />
        </td>
      </tr>
    );
  }

  const totalCost = position.quantity * position.buyPrice;
  const currentValue = position.quantity * stock.ltp;
  const gainLoss = currentValue - totalCost;
  const gainLossPercent = (gainLoss / totalCost) * 100;
  const isPositive = gainLoss >= 0;

  return (
    <motion.tr
      className="border-b border-dark-border hover:bg-dark-surface/50 transition-colors"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <td className="py-3 px-4">
        <span className="font-bold text-white">{position.symbol}</span>
        {position.notes && <p className="text-xs text-dark-text-secondary">{position.notes}</p>}
      </td>
      <td className="text-right py-3 px-4">{position.quantity}</td>
      <td className="text-right py-3 px-4">{formatCurrency(position.buyPrice)}</td>
      <td className="text-right py-3 px-4">{formatCurrency(stock.ltp)}</td>
      <td className="text-right py-3 px-4 font-bold">{formatCurrency(totalCost)}</td>
      <td className="text-right py-3 px-4 font-bold">{formatCurrency(currentValue)}</td>
      <td className={`text-right py-3 px-4 font-bold flex items-center justify-end gap-1 ${
        isPositive ? 'text-green-500' : 'text-red-500'
      }`}>
        {isPositive ? <FiTrendingUp size={16} /> : <FiTrendingDown size={16} />}
        <span>
          {formatCurrency(gainLoss)} ({formatPercent(gainLossPercent)})
        </span>
      </td>
      <td className="text-center py-3 px-4">
        <motion.button
          onClick={() => onRemove(position.symbol)}
          className="p-2 rounded-lg hover:bg-red-500/20 text-red-500 transition-all inline-flex"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiTrash2 size={18} />
        </motion.button>
      </td>
    </motion.tr>
  );
};

export default PortfolioPage;
