'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FiHome,
  FiSearch,
  FiTrendingUp,
  FiBarChart2,
  FiCalendar,
  FiLayout,
  FiLayers,
  FiBriefcase,
  FiShoppingCart,
  FiFilter,
  FiBell,
  FiX,
} from 'react-icons/fi';

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const navItems = [
  {
    label: 'Dashboard',
    href: '/',
    icon: FiHome,
    category: 'main',
  },
  {
    label: 'NEPSE Live',
    href: '/nepse/live',
    icon: FiTrendingUp,
    category: 'nepse',
  },
  {
    label: 'Heatmap',
    href: '/nepse/heatmap',
    icon: FiLayout,
    category: 'nepse',
  },
  {
    label: 'Indices',
    href: '/nepse/indices',
    icon: FiBarChart2,
    category: 'nepse',
  },
  {
    label: 'Stock Explorer',
    href: '/stocks',
    icon: FiSearch,
    category: 'explore',
  },
  {
    label: 'Watchlist',
    href: '/watchlist',
    icon: FiTrendingUp,
    category: 'explore',
  },
  {
    label: 'Comparison',
    href: '/comparison',
    icon: FiBarChart2,
    category: 'tools',
  },
  {
    label: 'Screener',
    href: '/screener',
    icon: FiFilter,
    category: 'tools',
  },
  {
    label: 'Calendar',
    href: '/calendar',
    icon: FiCalendar,
    category: 'tools',
  },
  {
    label: 'Alerts',
    href: '/alerts',
    icon: FiBell,
    category: 'tools',
  },
  {
    label: 'Markets',
    href: '/markets',
    icon: FiLayout,
    category: 'markets',
  },
  {
    label: 'Portfolio',
    href: '/portfolio',
    icon: FiBriefcase,
    category: 'portfolio',
  },
  {
    label: 'Admin',
    href: '/admin',
    icon: FiShoppingCart,
    category: 'admin',
  },
];

const categories = {
  main: 'Main',
  nepse: 'NEPSE Platform',
  explore: 'Explore',
  tools: 'Tools',
  markets: 'Markets',
  portfolio: 'Portfolio',
  admin: 'Admin',
};

export default function Sidebar({ open, onOpenChange }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const groupedItems = navItems.reduce(
    (acc, item) => {
      const category = categories[item.category as keyof typeof categories];
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, typeof navItems>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Close button (mobile) */}
      <div className="lg:hidden flex justify-between items-center p-4 border-b border-dark-border">
        <h2 className="font-bold text-lg">Menu</h2>
        <button
          onClick={() => onOpenChange(false)}
          className="p-1 hover:bg-dark-surface-2 rounded-lg"
        >
          <FiX size={20} />
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {Object.entries(groupedItems).map(([category, items]) => (
          <div key={category}>
            <h3 className="text-xs font-semibold text-dark-text-secondary uppercase tracking-wider mb-3 px-2">
              {category}
            </h3>
            <div className="space-y-2">
              {items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${
                      active
                        ? 'bg-brand-primary text-white shadow-premium'
                        : 'text-dark-text hover:bg-dark-surface-2'
                    }`}
                  >
                    <Icon size={18} className="flex-shrink-0" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Section */}
      <div className="border-t border-dark-border p-4 space-y-3">
        <button className="w-full px-4 py-2 rounded-lg bg-dark-surface-2 hover:bg-dark-surface transition-colors text-sm font-medium">
          Settings
        </button>
        <button className="w-full px-4 py-2 rounded-lg bg-dark-surface-2 hover:bg-dark-surface transition-colors text-sm font-medium">
          Help & Support
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        className="hidden lg:flex flex-col w-64 bg-dark-surface border-r border-dark-border"
        variants={{
          visible: { x: 0 },
          hidden: { x: -256 },
        }}
        initial="visible"
        animate="visible"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-30 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onOpenChange(false)}
            />

            {/* Sidebar Panel */}
            <motion.aside
              className="fixed left-0 top-0 bottom-0 w-64 bg-dark-surface border-r border-dark-border z-40 lg:hidden overflow-hidden"
              initial={{ x: -256 }}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
