'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MOCK_SECTORS } from '@/services/api-config';
import { formatPercent } from '@/utils/formatting';

const getColorForPerformance = (performance: number): string => {
  if (performance > 20) return 'from-success to-success/60';
  if (performance > 10) return 'from-success/80 to-success/40';
  if (performance > 0) return 'from-success/60 to-success/20';
  if (performance > -5) return 'from-danger/20 to-danger/5';
  if (performance > -10) return 'from-danger/40 to-danger/20';
  return 'from-danger to-danger/60';
};

const getBorderColor = (performance: number): string => {
  if (performance > 0) return 'border-success/30';
  if (performance < 0) return 'border-danger/30';
  return 'border-dark-border';
};

export default function SectorHeatmap() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3 },
    },
  };

  return (
    <motion.div
      className="card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-xl font-bold mb-6">Sector Performance Heatmap</h2>

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {MOCK_SECTORS.map((sector, index) => (
          <motion.div
            key={sector.name}
            className={`p-4 rounded-xl border-2 ${getBorderColor(sector.performance)} bg-gradient-to-br ${getColorForPerformance(sector.performance)} cursor-pointer hover:shadow-premium transition-all duration-300 group`}
            variants={itemVariants}
            whileHover={{
              scale: 1.05,
              boxShadow: '0 20px 25px -5px rgba(0, 102, 255, 0.2)',
            }}
          >
            {/* Sector Name */}
            <p className="font-semibold text-sm mb-2 group-hover:text-white transition-colors line-clamp-2">
              {sector.name}
            </p>

            {/* Performance Value */}
            <p className={`text-2xl font-bold mb-1 ${
              sector.performance > 0 ? 'text-success' : 'text-danger'
            }`}>
              {formatPercent(sector.performance, true)}
            </p>

            {/* Change */}
            <p className={`text-xs font-medium ${
              sector.change > 0
                ? 'text-success'
                : sector.change < 0
                ? 'text-danger'
                : 'text-dark-text-secondary'
            }`}>
              Today: {sector.change > 0 ? '+' : ''}{formatPercent(sector.change, false)}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Legend */}
      <div className="mt-8 pt-6 border-t border-dark-border">
        <p className="text-xs text-dark-text-secondary font-medium mb-3">Performance Range</p>
        <div className="flex gap-2 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-success" />
            <span className="text-dark-text-secondary">+20%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-success/60" />
            <span className="text-dark-text-secondary">+10%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-dark-surface-2" />
            <span className="text-dark-text-secondary">Neutral</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-danger/60" />
            <span className="text-dark-text-secondary">-10%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-danger" />
            <span className="text-dark-text-secondary">-20%</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
