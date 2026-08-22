'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown, FiBarChart2, FiPieChart } from 'react-icons/fi';
import { formatCurrency, formatCompactNumber, formatPercent } from '@/utils/formatting';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0,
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

interface OverviewCard {
  label: string;
  value: string | number;
  change: number;
  changePercent: number;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

export default function MarketOverview() {
  const cards: OverviewCard[] = [
    {
      label: 'Total Market Cap',
      value: formatCompactNumber(105.2e12),
      change: 1.2e12,
      changePercent: 1.15,
      icon: <FiPieChart size={24} />,
      trend: 'up',
    },
    {
      label: 'Gainers',
      value: '2,341',
      change: 125,
      changePercent: 5.6,
      icon: <FiTrendingUp size={24} />,
      trend: 'up',
    },
    {
      label: 'Losers',
      value: '1,854',
      change: -89,
      changePercent: -4.6,
      icon: <FiTrendingDown size={24} />,
      trend: 'down',
    },
    {
      label: 'Trading Volume',
      value: formatCompactNumber(245.6e9),
      change: 12.4e9,
      changePercent: 5.3,
      icon: <FiBarChart2 size={24} />,
      trend: 'up',
    },
  ];

  return (
    <motion.div
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {cards.map((card, index) => (
        <motion.div
          key={index}
          className="card p-6"
          variants={itemVariants}
          whileHover={{ y: -5, boxShadow: '0 20px 25px -5px rgba(0, 102, 255, 0.1)' }}
        >
          {/* Icon */}
          <div className={`inline-flex p-3 rounded-lg mb-4 ${
            card.trend === 'up'
              ? 'bg-success/10 text-success'
              : card.trend === 'down'
              ? 'bg-danger/10 text-danger'
              : 'bg-brand-primary/10 text-brand-primary'
          }`}>
            {card.icon}
          </div>

          {/* Label */}
          <p className="text-dark-text-secondary text-sm font-medium mb-2">{card.label}</p>

          {/* Value */}
          <div className="flex items-end gap-2 mb-4">
            <h3 className="text-2xl sm:text-3xl font-bold">{card.value}</h3>
          </div>

          {/* Change */}
          <div className={`flex items-center gap-1 text-sm font-semibold ${
            card.trend === 'up'
              ? 'text-success'
              : card.trend === 'down'
              ? 'text-danger'
              : 'text-dark-text'
          }`}>
            {card.trend === 'up' && <FiTrendingUp size={16} />}
            {card.trend === 'down' && <FiTrendingDown size={16} />}
            <span>
              {card.trend === 'up' ? '+' : ''}{formatPercent(card.changePercent)}
            </span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
