'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiFilter, FiX } from 'react-icons/fi';
import { MOCK_STOCKS } from '@/services/api-config';
import { formatCurrency, formatPercent } from '@/utils/formatting';

interface FilterCriteria {
  minMarketCap: number | null;
  maxMarketCap: number | null;
  minPE: number | null;
  maxPE: number | null;
  minDividend: number | null;
  maxDividend: number | null;
  minVolume: number | null;
  maxVolume: number | null;
  minBeta: number | null;
  maxBeta: number | null;
  sectors: string[];
}

const SECTORS = [
  'Technology',
  'Healthcare',
  'Financials',
  'Consumer Discretionary',
  'Industrials',
  'Consumer Staples',
  'Energy',
  'Materials',
  'Real Estate',
  'Utilities',
  'Communication Services',
];

export default function ScreenerPage() {
  const [showFilters, setShowFilters] = useState(true);
  const [filters, setFilters] = useState<FilterCriteria>({
    minMarketCap: null,
    maxMarketCap: null,
    minPE: null,
    maxPE: null,
    minDividend: null,
    maxDividend: null,
    minVolume: null,
    maxVolume: null,
    minBeta: null,
    maxBeta: null,
    sectors: [],
  });

  const filteredStocks = useMemo(() => {
    return MOCK_STOCKS.filter(stock => {
      if (filters.minMarketCap && stock.marketCap < filters.minMarketCap) return false;
      if (filters.maxMarketCap && stock.marketCap > filters.maxMarketCap) return false;
      if (filters.minPE && stock.peRatio < filters.minPE) return false;
      if (filters.maxPE && stock.peRatio > filters.maxPE) return false;
      if (filters.minDividend && stock.dividendYield < filters.minDividend) return false;
      if (filters.maxDividend && stock.dividendYield > filters.maxDividend) return false;
      if (filters.minVolume && stock.volume < filters.minVolume) return false;
      if (filters.maxVolume && stock.volume > filters.maxVolume) return false;
      if (filters.minBeta && stock.beta < filters.minBeta) return false;
      if (filters.maxBeta && stock.beta > filters.maxBeta) return false;
      if (filters.sectors.length > 0 && !filters.sectors.includes(stock.sector)) return false;
      return true;
    });
  }, [filters]);

  const updateFilter = (key: keyof FilterCriteria, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleSector = (sector: string) => {
    setFilters(prev => ({
      ...prev,
      sectors: prev.sectors.includes(sector)
        ? prev.sectors.filter(s => s !== sector)
        : [...prev.sectors, sector],
    }));
  };

  const resetFilters = () => {
    setFilters({
      minMarketCap: null,
      maxMarketCap: null,
      minPE: null,
      maxPE: null,
      minDividend: null,
      maxDividend: null,
      minVolume: null,
      maxVolume: null,
      minBeta: null,
      maxBeta: null,
      sectors: [],
    });
  };

  const hasActiveFilters = Object.values(filters).some(v => {
    if (Array.isArray(v)) return v.length > 0;
    return v !== null;
  });

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gradient mb-2">Stock Screener</h1>
          <p className="text-dark-text-secondary">
            {filteredStocks.length} stocks matching criteria
          </p>
        </div>
        <motion.button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/80 rounded-lg font-medium transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiFilter size={20} />
          {showFilters ? 'Hide' : 'Show'} Filters
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters */}
        {showFilters && (
          <motion.div
            className="lg:col-span-1 card p-6 h-fit sticky top-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">Filters</h3>
              {hasActiveFilters && (
                <motion.button
                  onClick={resetFilters}
                  className="text-sm text-brand-primary hover:text-brand-primary/80 transition-colors"
                  whileHover={{ scale: 1.1 }}
                >
                  <FiX size={18} />
                </motion.button>
              )}
            </div>

            <div className="space-y-6">
              {/* Market Cap */}
              <div>
                <label className="block text-sm font-medium mb-2 text-dark-text-secondary">
                  Market Cap (Trillions)
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minMarketCap ? filters.minMarketCap / 1000000000000 : ''}
                    onChange={e =>
                      updateFilter(
                        'minMarketCap',
                        e.target.value ? parseFloat(e.target.value) * 1000000000000 : null
                      )
                    }
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxMarketCap ? filters.maxMarketCap / 1000000000000 : ''}
                    onChange={e =>
                      updateFilter(
                        'maxMarketCap',
                        e.target.value ? parseFloat(e.target.value) * 1000000000000 : null
                      )
                    }
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                </div>
              </div>

              {/* P/E Ratio */}
              <div>
                <label className="block text-sm font-medium mb-2 text-dark-text-secondary">
                  P/E Ratio
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPE ?? ''}
                    onChange={e => updateFilter('minPE', e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPE ?? ''}
                    onChange={e => updateFilter('maxPE', e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                </div>
              </div>

              {/* Dividend Yield */}
              <div>
                <label className="block text-sm font-medium mb-2 text-dark-text-secondary">
                  Dividend Yield (%)
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min"
                    step="0.01"
                    value={filters.minDividend ?? ''}
                    onChange={e => updateFilter('minDividend', e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    step="0.01"
                    value={filters.maxDividend ?? ''}
                    onChange={e => updateFilter('maxDividend', e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                </div>
              </div>

              {/* Beta */}
              <div>
                <label className="block text-sm font-medium mb-2 text-dark-text-secondary">Beta</label>
                <div className="space-y-2">
                  <input
                    type="number"
                    placeholder="Min"
                    step="0.01"
                    value={filters.minBeta ?? ''}
                    onChange={e => updateFilter('minBeta', e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    step="0.01"
                    value={filters.maxBeta ?? ''}
                    onChange={e => updateFilter('maxBeta', e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-dark-surface border border-dark-border rounded-lg text-white placeholder-dark-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                  />
                </div>
              </div>

              {/* Sectors */}
              <div>
                <label className="block text-sm font-medium mb-3 text-dark-text-secondary">
                  Sectors
                </label>
                <div className="space-y-2">
                  {SECTORS.map(sector => (
                    <label key={sector} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={filters.sectors.includes(sector)}
                        onChange={() => toggleSector(sector)}
                        className="w-4 h-4 rounded border-dark-border bg-dark-surface checked:bg-brand-primary cursor-pointer"
                      />
                      <span className="text-sm text-dark-text-secondary group-hover:text-white transition-colors">
                        {sector}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results */}
        <div className={showFilters ? 'lg:col-span-3' : 'lg:col-span-4'}>
          {filteredStocks.length === 0 ? (
            <motion.div
              className="card p-12 flex flex-col items-center justify-center min-h-96"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mb-4 flex items-center justify-center">
                <FiFilter size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-2">No Results</h3>
              <p className="text-dark-text-secondary text-center max-w-md">
                No stocks match your filter criteria. Try adjusting your filters.
              </p>
            </motion.div>
          ) : (
            <motion.div
              className="card p-6 overflow-x-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left py-3 px-4 font-bold text-dark-text-secondary">Symbol</th>
                    <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Price</th>
                    <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Change</th>
                    <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Market Cap</th>
                    <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">P/E</th>
                    <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Dividend</th>
                    <th className="text-right py-3 px-4 font-bold text-dark-text-secondary">Beta</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStocks.map((stock, index) => (
                    <motion.tr
                      key={stock.symbol}
                      className="border-b border-dark-border hover:bg-dark-surface/50 transition-colors"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <td className="py-3 px-4">
                        <span className="font-bold text-white">{stock.symbol}</span>
                        <p className="text-xs text-dark-text-secondary">{stock.sector}</p>
                      </td>
                      <td className="text-right py-3 px-4 font-bold">{formatCurrency(stock.price)}</td>
                      <td className={`text-right py-3 px-4 font-bold ${
                        stock.priceChange >= 0 ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {formatPercent(stock.priceChangePercent)}
                      </td>
                      <td className="text-right py-3 px-4">${(stock.marketCap / 1000000000000).toFixed(1)}T</td>
                      <td className="text-right py-3 px-4">{stock.peRatio.toFixed(2)}</td>
                      <td className="text-right py-3 px-4">{formatPercent(stock.dividendYield)}</td>
                      <td className="text-right py-3 px-4">{stock.beta.toFixed(2)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
