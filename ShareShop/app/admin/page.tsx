'use client';

import { motion } from 'framer-motion';

export default function AdminPage() {
  const adminSections = ['Manage Stocks', 'Manage News', 'Manage Sectors', 'Manage Banners', 'User Management', 'Analytics'];

  return (
    <motion.div className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">Admin Panel</h1>
        <p className="text-dark-text-secondary">Manage platform content and settings</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminSections.map((section, i) => (
          <motion.div
            key={section}
            className="card p-8 cursor-pointer hover:bg-dark-surface transition-colors"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -5 }}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-brand-primary to-brand-secondary rounded-lg mb-4" />
            <h3 className="font-bold mb-2">{section}</h3>
            <p className="text-sm text-dark-text-secondary">Coming soon</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
