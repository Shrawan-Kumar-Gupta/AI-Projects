'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiToggleLeft, FiBell, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import { useAlertsStore, PriceAlert } from '@/stores/nepseStore';
import { useNepseStock } from '@/hooks/useNepseLiveData';
import { MOCK_STOCKS } from '@/services/api-config';
import { formatCurrency } from '@/utils/formatting';

export default function AlertsPage() {
  const [isAddingAlert, setIsAddingAlert] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [alertType, setAlertType] = useState<'above' | 'below'>('above');
  const [targetPrice, setTargetPrice] = useState('');
  const { alerts, addAlert, removeAlert, toggleAlert } = useAlertsStore();

  const handleAddAlert = () => {
    if (selectedSymbol && targetPrice) {
      addAlert({
        symbol: selectedSymbol,
        type: alertType,
        targetPrice: parseFloat(targetPrice),
        isActive: true,
      });
      setSelectedSymbol('');
      setTargetPrice('');
      setAlertType('above');
      setIsAddingAlert(false);
    }
  };

  const activeAlerts = alerts.filter(a => a.isActive);
  const inactiveAlerts = alerts.filter(a => !a.isActive);

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-2">Price Alerts</h1>
          <p className="text-dark-text-secondary">
            {activeAlerts.length} active alert{activeAlerts.length !== 1 ? 's' : ''}
          </p>
        </div>
        <motion.button
          onClick={() => setIsAddingAlert(!isAddingAlert)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiPlus size={20} />
          New Alert
        </motion.button>
      </div>

      {isAddingAlert && (
        <motion.div
          className="card p-6 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3 className="text-lg font-bold mb-4">Create Price Alert</h3>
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
                Alert Type
              </label>
              <select
                value={alertType}
                onChange={e => setAlertType(e.target.value as 'above' | 'below')}
                className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="above">Price goes above</option>
                <option value="below">Price goes below</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-dark-text-secondary mb-2">
                Target Price
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={targetPrice}
                onChange={e => setTargetPrice(e.target.value)}
                placeholder="Enter target price"
                className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <motion.button
              onClick={() => setIsAddingAlert(false)}
              className="flex-1 py-2 px-4 rounded-lg bg-dark-surface hover:bg-dark-surface/80 transition-colors"
              whileHover={{ scale: 1.02 }}
            >
              Cancel
            </motion.button>
            <motion.button
              onClick={handleAddAlert}
              disabled={!selectedSymbol || !targetPrice}
              className="flex-1 py-2 px-4 rounded-lg bg-brand-primary hover:bg-brand-primary/80 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all"
              whileHover={{ scale: 1.02 }}
            >
              Create Alert
            </motion.button>
          </div>
        </motion.div>
      )}

      {alerts.length === 0 ? (
        <motion.div
          className="card p-12 flex flex-col items-center justify-center min-h-96"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mb-4 flex items-center justify-center">
            <FiBell size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-2">No Alerts</h3>
          <p className="text-dark-text-secondary text-center max-w-md mb-6">
            Create a price alert to be notified when a stock reaches your target price.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Active Alerts */}
          {activeAlerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-xl font-bold mb-4 text-green-400">Active Alerts</h2>
              <div className="space-y-3">
                {activeAlerts.map((alert, index) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    index={index}
                    onToggle={toggleAlert}
                    onRemove={removeAlert}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Inactive Alerts */}
          {inactiveAlerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-xl font-bold mb-4 text-dark-text-secondary">Inactive Alerts</h2>
              <div className="space-y-3">
                {inactiveAlerts.map((alert, index) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    index={index}
                    onToggle={toggleAlert}
                    onRemove={removeAlert}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
}

interface AlertCardProps {
  alert: PriceAlert;
  index: number;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

const AlertCard: React.FC<AlertCardProps> = ({ alert, index, onToggle, onRemove }) => {
  const { data: stock } = useNepseStock(alert.symbol);

  if (!stock) return null;

  const isAboveTarget = stock.ltp > alert.targetPrice;
  const isPriceAlert = alert.type === 'above' ? isAboveTarget : !isAboveTarget;

  return (
    <motion.div
      className={`card p-4 flex items-center justify-between ${
        alert.isActive ? 'border border-green-500/30' : 'opacity-60'
      }`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <div className="flex items-center gap-4 flex-1">
        <div className={`p-3 rounded-lg ${
          alert.type === 'above'
            ? 'bg-blue-500/20 text-blue-400'
            : 'bg-purple-500/20 text-purple-400'
        }`}>
          {alert.type === 'above' ? (
            <FiArrowUp size={20} />
          ) : (
            <FiArrowDown size={20} />
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg">{alert.symbol}</h3>
            <span className="text-xs px-2 py-1 bg-dark-surface rounded">
              {alert.type === 'above' ? 'Above' : 'Below'} {formatCurrency(alert.targetPrice)}
            </span>
            {isPriceAlert && (
              <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded">
                Triggered ✓
              </span>
            )}
          </div>
          <div className="text-sm text-dark-text-secondary">
            Current: {formatCurrency(stock.ltp)}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <motion.button
          onClick={() => onToggle(alert.id)}
          className={`p-2 rounded-lg transition-colors ${
            alert.isActive
              ? 'hover:bg-red-500/20 text-red-400'
              : 'hover:bg-green-500/20 text-green-400'
          }`}
          whileHover={{ scale: 1.1 }}
        >
          <FiToggleLeft size={20} />
        </motion.button>
        <motion.button
          onClick={() => onRemove(alert.id)}
          className="p-2 rounded-lg hover:bg-red-500/20 text-red-500 transition-all"
          whileHover={{ scale: 1.1 }}
        >
          <FiTrash2 size={20} />
        </motion.button>
      </div>
    </motion.div>
  );
};
