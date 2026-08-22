'use client';

/**
 * NEPSE Indices Tracking Page
 * Live tracking of all NEPSE indices
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { useNepseIndices } from '@/hooks/useNepseLiveData';

interface IndexCard {
  name: string;
  symbol: string;
  value: number;
  change: number;
  percentChange: number;
  previousClose: number;
  high: number;
  low: number;
}

const MOCK_INDEX_HISTORY = [
  { timestamp: '09:00', value: 4500, sentiment: 50 },
  { timestamp: '09:30', value: 4520, sentiment: 55 },
  { timestamp: '10:00', value: 4515, sentiment: 52 },
  { timestamp: '10:30', value: 4535, sentiment: 58 },
  { timestamp: '11:00', value: 4550, sentiment: 62 },
  { timestamp: '11:30', value: 4545, sentiment: 60 },
  { timestamp: '12:00', value: 4555, sentiment: 65 },
  { timestamp: '12:30', value: 4560, sentiment: 68 },
  { timestamp: '13:00', value: 4575, sentiment: 72 },
  { timestamp: '13:30', value: 4570, sentiment: 70 },
  { timestamp: '14:00', value: 4590, sentiment: 75 },
];

const IndexCard: React.FC<IndexCard & { index: number }> = ({
  name,
  symbol,
  value,
  change,
  percentChange,
  previousClose,
  high,
  low,
  index,
}) => {
  const isPositive = percentChange >= 0;
  const bgColor = isPositive ? 'bg-success/10 border-success/20' : 'bg-danger/10 border-danger/20';
  const textColor = isPositive ? 'text-success' : 'text-danger';

  return (
    <motion.div
      className={`card p-6 border ${bgColor}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -5 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{name}</h3>
          <p className="text-xs text-dark-text-secondary">{symbol}</p>
        </div>
        {isPositive ? (
          <FiTrendingUp className={`text-2xl ${textColor}`} />
        ) : (
          <FiTrendingDown className={`text-2xl ${textColor}`} />
        )}
      </div>

      {/* Main Value */}
      <motion.div
        className="mb-4"
        key={value}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
      >
        <p className="text-3xl font-bold text-white mb-2">{value.toFixed(2)}</p>
        <div className={`flex items-center gap-2 ${textColor} font-bold`}>
          <span>{isPositive ? '+' : ''}{change.toFixed(2)}</span>
          <span>{isPositive ? '+' : ''}{percentChange.toFixed(2)}%</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-dark-surface-2 p-3 rounded">
          <p className="text-dark-text-secondary text-xs mb-1">Previous Close</p>
          <p className="font-bold text-white">{previousClose.toFixed(2)}</p>
        </div>
        <div className="bg-dark-surface-2 p-3 rounded">
          <p className="text-dark-text-secondary text-xs mb-1">High</p>
          <p className="font-bold text-success">{high.toFixed(2)}</p>
        </div>
        <div className="bg-dark-surface-2 p-3 rounded">
          <p className="text-dark-text-secondary text-xs mb-1">Low</p>
          <p className="font-bold text-danger">{low.toFixed(2)}</p>
        </div>
        <div className="bg-dark-surface-2 p-3 rounded">
          <p className="text-dark-text-secondary text-xs mb-1">Range</p>
          <p className="font-bold text-white">{(high - low).toFixed(2)}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default function NepseIndicesPage() {
  const { data: indices, isLoading } = useNepseIndices();
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (isLoading || !indices) {
    return (
      <motion.div
        className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="space-y-6">
          <div className="h-20 bg-dark-surface-2 rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 bg-dark-surface-2 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  const selectedIndexData = indices[selectedIndex];

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">NEPSE Indices</h1>
        <p className="text-dark-text-secondary">
          Real-time tracking of major market indices
        </p>
      </div>

      {/* Index Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {indices.map((index, idx) => (
          <motion.div
            key={idx}
            onClick={() => setSelectedIndex(idx)}
            className="cursor-pointer"
          >
            <IndexCard {...index} index={idx} />
          </motion.div>
        ))}
      </div>

      {/* Detailed Chart Section */}
      <motion.div
        className="card p-6 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">{selectedIndexData.name}</h2>
          <div className="flex items-baseline gap-4">
            <span className="text-3xl font-bold text-white">
              {selectedIndexData.value.toFixed(2)}
            </span>
            <span
              className={`text-lg font-bold px-4 py-2 rounded-lg ${
                selectedIndexData.percentChange >= 0
                  ? 'bg-success/20 text-success'
                  : 'bg-danger/20 text-danger'
              }`}
            >
              {selectedIndexData.percentChange >= 0 ? '+' : ''}
              {selectedIndexData.percentChange.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Line Chart */}
        <div className="bg-dark-bg rounded-lg p-4 mb-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={MOCK_INDEX_HISTORY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="timestamp" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1f35',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#0066ff"
                dot={false}
                strokeWidth={3}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sentiment Bar Chart */}
        <div className="bg-dark-bg rounded-lg p-4">
          <h3 className="font-bold mb-4">Market Sentiment (Bull Index)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_INDEX_HISTORY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="timestamp" stroke="#6b7280" tick={{ fontSize: 12 }} />
              <YAxis stroke="#6b7280" domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1f35',
                  border: '1px solid #374151',
                }}
              />
              <Bar
                dataKey="sentiment"
                fill="#6366f1"
                isAnimationActive={false}
              >
                {MOCK_INDEX_HISTORY.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.sentiment > 50 ? '#10b981' : '#ef4444'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Index Details */}
      <motion.div
        className="card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h3 className="text-xl font-bold mb-6">Index Details</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              label: 'Current Value',
              value: selectedIndexData.value.toFixed(2),
            },
            {
              label: 'Change (Points)',
              value: selectedIndexData.change.toFixed(2),
              color: selectedIndexData.change >= 0 ? 'text-success' : 'text-danger',
            },
            {
              label: 'Change (%)',
              value: `${selectedIndexData.percentChange >= 0 ? '+' : ''}${selectedIndexData.percentChange.toFixed(2)}%`,
              color: selectedIndexData.percentChange >= 0 ? 'text-success' : 'text-danger',
            },
            {
              label: 'High',
              value: selectedIndexData.high.toFixed(2),
            },
            {
              label: 'Low',
              value: selectedIndexData.low.toFixed(2),
            },
            {
              label: 'Previous Close',
              value: selectedIndexData.previousClose.toFixed(2),
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-dark-surface-2 p-4 rounded-lg">
              <p className="text-dark-text-secondary text-sm mb-2">{item.label}</p>
              <p className={`text-2xl font-bold text-white ${item.color || ''}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
