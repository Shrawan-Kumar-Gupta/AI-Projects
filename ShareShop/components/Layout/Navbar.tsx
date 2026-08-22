'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiMenu, FiX, FiSun, FiMoon, FiSearch, FiBell, FiSettings } from 'react-icons/fi';

interface NavbarProps {
  onSidebarToggle: () => void;
}

export default function Navbar({ onSidebarToggle }: NavbarProps) {
  const [searchActive, setSearchActive] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (typeof document !== 'undefined') {
      const htmlElement = document.documentElement;
      if (isDark) {
        htmlElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      } else {
        htmlElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      }
    }
  };

  return (
    <nav className="sticky top-0 z-40 bg-dark-surface border-b border-dark-border">
      <div className="h-16 px-4 sm:px-6 md:px-8 flex items-center justify-between gap-4">
        {/* Left Section - Menu and Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={onSidebarToggle}
            className="p-2 hover:bg-dark-surface-2 rounded-lg transition-colors lg:hidden"
            aria-label="Toggle sidebar"
          >
            <FiMenu size={20} />
          </button>

          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
              <span className="text-white font-bold text-sm">SS</span>
            </div>
            <span className="hidden sm:inline font-bold text-lg text-gradient">ShareShop</span>
          </Link>
        </div>

        {/* Center Section - Search Bar */}
        <motion.div
          className="hidden md:flex flex-1 max-w-xs relative"
          initial={false}
          animate={searchActive ? { width: '100%' } : {}}
        >
          <div className="relative w-full">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-secondary" />
            <input
              type="text"
              placeholder="Search stocks..."
              className="input pl-10 w-full"
              onFocus={() => setSearchActive(true)}
              onBlur={() => setSearchActive(false)}
            />
          </div>
        </motion.div>

        {/* Right Section - Icons */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Search */}
          <button className="md:hidden p-2 hover:bg-dark-surface-2 rounded-lg transition-colors">
            <FiSearch size={20} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-dark-surface-2 rounded-lg transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
          </button>

          {/* Notifications */}
          <button className="relative p-2 hover:bg-dark-surface-2 rounded-lg transition-colors">
            <FiBell size={20} />
            <div className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
          </button>

          {/* Settings */}
          <button className="p-2 hover:bg-dark-surface-2 rounded-lg transition-colors">
            <FiSettings size={20} />
          </button>

          {/* User Avatar */}
          <button className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary hover:shadow-premium transition-all">
            <span className="text-white font-semibold text-sm">U</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
