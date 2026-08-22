'use client';

import { motion } from 'framer-motion';

export default function MarketsPage() {
  const markets = ['Stocks', 'ETFs', 'Mutual Funds', 'Indices', 'Commodities', 'Forex', 'Cryptocurrency', 'Bonds'];

  return (
    <motion.div className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">Global Markets</h1>
        <p className="text-dark-text-secondary">Explore different asset classes</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {markets.map((market, i) => (
          <motion.div
            key={market}
            className="card p-8 text-center cursor-pointer hover:bg-dark-surface transition-colors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -5 }}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mx-auto mb-4" />
            <h3 className="font-bold">{market}</h3>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
