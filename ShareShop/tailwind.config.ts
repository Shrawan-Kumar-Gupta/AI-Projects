import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand colors - Premium fintech palette
        'brand-primary': '#0066ff',
        'brand-secondary': '#00d4ff',
        'success': '#00c853',
        'warning': '#ffb300',
        'danger': '#ff3b30',
        'neutral': '#f5f5f5',
        
        // Dark theme colors
        'dark-bg': '#0a0e27',
        'dark-surface': '#111933',
        'dark-surface-2': '#1a1f3a',
        'dark-border': '#2d3142',
        'dark-text': '#e4e4e7',
        'dark-text-secondary': '#a1a1a6',
        
        // Light theme colors
        'light-bg': '#ffffff',
        'light-surface': '#f8f9fa',
        'light-border': '#e0e0e0',
        'light-text': '#1a1a1a',
      },
      backgroundColor: {
        'gradient-start': '#0a0e27',
        'gradient-end': '#1a1f3a',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'premium-gradient': 'linear-gradient(135deg, #0066ff 0%, #00d4ff 100%)',
        'dark-gradient': 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%)',
      },
      boxShadow: {
        'premium': '0 20px 25px -5px rgba(0, 102, 255, 0.1)',
        'premium-lg': '0 25px 50px -12px rgba(0, 102, 255, 0.15)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'card-dark': '0 4px 15px rgba(0, 0, 0, 0.3)',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
      },
      keyframes: {
        glow: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        slideUp: {
          from: { transform: 'translateY(10px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#e4e4e7',
            a: {
              color: '#0066ff',
              '&:hover': {
                color: '#00d4ff',
              },
            },
          },
        },
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      spacing: {
        'safe': 'env(safe-area-inset-bottom)',
      },
    },
  },
}

export default config
