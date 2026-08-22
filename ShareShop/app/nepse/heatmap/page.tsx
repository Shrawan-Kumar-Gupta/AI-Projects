'use client';

/**
 * NEPSE Sector Performance Heatmap
 * Real-time visual sector performance analysis
 */

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useSectorPerformance, useNepseAllStocks } from '@/hooks/useNepseLiveData';

interface SectorTile {
  sector: string;
  performance: number;
  stockCount: number;
  gainers: number;
  losers: number;
  totalVolume: number;
}

const getColorForPerformance = (performance: number): string => {
  if (performance >= 10) return 'from-success to-success/60';
  if (performance >= 5) return 'from-success/80 to-success/40';
  if (performance >= 2) return 'from-success/60 to-success/20';
  if (performance >= 0) return 'from-success/40 to-dark-surface-2';
  if (performance >= -2) return 'from-danger/40 to-dark-surface-2';
  if (performance >= -5) return 'from-danger/60 to-danger/20';
  if (performance >= -10) return 'from-danger/80 to-danger/40';
  return 'from-danger to-danger/60';
};

const getTextColorForPerformance = (performance: number): string => {
  if (performance >= 5) return 'text-success';
  if (performance > 0) return 'text-success/80';
  if (performance >= -5) return 'text-white';
  if (performance > -10) return 'text-danger/80';
  return 'text-danger';
};

const SectorTile: React.FC<SectorTile & { index: number }> = ({
  sector,
  performance,
  stockCount,
  gainers,
  losers,
  totalVolume,
  index,
}) => {
  const bgGradient = getColorForPerformance(performance);
  const textColor = getTextColorForPerformance(performance);

  return (
    <motion.div
      className={`bg-gradient-to-br ${bgGradient} p-6 rounded-lg cursor-pointer border border-white/10 hover:border-brand-primary/30 transition-all group relative overflow-hidden`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.05, borderColor: 'rgba(0, 102, 255, 0.5)' }}
    >
      {/* Background effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">{sector}</h3>
            <p className="text-xs text-white/60">{stockCount} stocks</p>
          </div>
          <div
            className={`text-3xl font-bold ${textColor}`}
          >
            {performance > 0 ? '+' : ''}
            {performance.toFixed(2)}%
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs mb-4">
          <div className="bg-white/10 rounded px-2 py-1">
            <p className="text-white/60">Gainers</p>
            <p className="font-bold text-success">{gainers}</p>
          </div>
          <div className="bg-white/10 rounded px-2 py-1">
            <p className="text-white/60">Losers</p>
            <p className="font-bold text-danger">{losers}</p>
          </div>
        </div>

        {/* Volume Bar */}
        <div className="bg-white/10 rounded overflow-hidden h-2">
          <motion.div
            className={`h-full ${performance > 0 ? 'bg-success' : 'bg-danger'}`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, (totalVolume / 100000000) * 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default function NepseHeatmapPage() {
  const { data: sectorPerformance, isLoading } = useSectorPerformance();

  const sortedSectors = useMemo(() => {
    if (!sectorPerformance) return [];
    return [...sectorPerformance].sort((a, b) => b.performance - a.performance);
  }, [sectorPerformance]);

  if (isLoading || !sectorPerformance) {
    return (
      <motion.div
        className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-2">Sector Heatmap</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="h-32 bg-dark-surface-2 rounded-lg animate-pulse" />
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">Sector Heatmap</h1>
        <p className="text-dark-text-secondary">
          Real-time sector performance visualization - Each tile represents a sector with size and color based on performance
        </p>
      </div>

      {/* Legend */}
      <motion.div
        className="card p-4 mb-8 flex items-center justify-between flex-wrap gap-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4 flex-wrap">
          {[
            { label: 'Strong Buy', color: 'bg-success' },
            { label: 'Buy', color: 'bg-success/60' },
            { label: 'Neutral', color: 'bg-warning/60' },
            { label: 'Sell', color: 'bg-danger/60' },
            { label: 'Strong Sell', color: 'bg-danger' },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded ${item.color}`} />
              <span className="text-sm text-dark-text-secondary">{item.label}</span>
            </div>
          ))}
        </div>
        <div className="text-xs text-dark-text-secondary">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </motion.div>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {sortedSectors.map((sector, idx) => (
          <SectorTile
            key={sector.sector}
            index={idx}
            {...sector}
          />
        ))}
      </div>

      {/* Summary Statistics */}
      <motion.div
        className="card p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-xl font-bold mb-6">Summary</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Top Sector */}
          <div className="p-4 bg-success/10 border border-success/30 rounded-lg">
            <p className="text-dark-text-secondary text-sm mb-2">Top Sector</p>
            <p className="text-2xl font-bold text-success">
              {sortedSectors[0]?.sector}
            </p>
            <p className="text-success font-bold mt-2">
              +{sortedSectors[0]?.performance.toFixed(2)}%
            </p>
          </div>

          {/* Bottom Sector */}
          <div className="p-4 bg-danger/10 border border-danger/30 rounded-lg">
            <p className="text-dark-text-secondary text-sm mb-2">Bottom Sector</p>
            <p className="text-2xl font-bold text-danger">
              {sortedSectors[sortedSectors.length - 1]?.sector}
            </p>
            <p className="text-danger font-bold mt-2">
              {sortedSectors[sortedSectors.length - 1]?.performance.toFixed(2)}%
            </p>
          </div>

          {/* Average Performance */}
          <div className="p-4 bg-info/10 border border-info/30 rounded-lg">
            <p className="text-dark-text-secondary text-sm mb-2">Avg Performance</p>
            <p className="text-2xl font-bold text-info">
              {(
                sectorPerformance.reduce((sum, s) => sum + s.performance, 0) /
                sectorPerformance.length
              ).toFixed(2)}%
            </p>
            <p className="text-info font-bold mt-2">
              {sectorPerformance.filter(s => s.performance > 0).length} gainers,{' '}
              {sectorPerformance.filter(s => s.performance < 0).length} losers
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
