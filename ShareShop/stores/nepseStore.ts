/**
 * NEPSE Market State Store (Zustand)
 * Handles watchlist, portfolio, favorites, and alerts
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NepseStock } from '@/types';

// ============================================================================
// WATCHLIST STORE
// ============================================================================

interface WatchlistItem {
  symbol: string;
  addedAt: number;
  notes?: string;
}

interface WatchlistStore {
  items: WatchlistItem[];
  addToWatchlist: (symbol: string, notes?: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
  clearWatchlist: () => void;
  getWatchlist: () => WatchlistItem[];
}

export const useWatchlistStore = create<WatchlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      addToWatchlist: (symbol: string, notes?: string) => {
        set(state => {
          if (state.items.some(item => item.symbol === symbol)) {
            return state;
          }
          return {
            items: [
              ...state.items,
              {
                symbol,
                addedAt: Date.now(),
                notes,
              },
            ],
          };
        });
      },

      removeFromWatchlist: (symbol: string) => {
        set(state => ({
          items: state.items.filter(item => item.symbol !== symbol),
        }));
      },

      isInWatchlist: (symbol: string) => {
        return get().items.some(item => item.symbol === symbol);
      },

      clearWatchlist: () => {
        set({ items: [] });
      },

      getWatchlist: () => {
        return get().items;
      },
    }),
    {
      name: 'nepse-watchlist',
    }
  )
);

// ============================================================================
// FAVORITES STORE
// ============================================================================

interface FavoritesStore {
  symbols: string[];
  addFavorite: (symbol: string) => void;
  removeFavorite: (symbol: string) => void;
  isFavorite: (symbol: string) => boolean;
  getFavorites: () => string[];
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      symbols: [],

      addFavorite: (symbol: string) => {
        set(state => {
          if (state.symbols.includes(symbol)) {
            return state;
          }
          return {
            symbols: [...state.symbols, symbol],
          };
        });
      },

      removeFavorite: (symbol: string) => {
        set(state => ({
          symbols: state.symbols.filter(s => s !== symbol),
        }));
      },

      isFavorite: (symbol: string) => {
        return get().symbols.includes(symbol);
      },

      getFavorites: () => {
        return get().symbols;
      },

      clearFavorites: () => {
        set({ symbols: [] });
      },
    }),
    {
      name: 'nepse-favorites',
    }
  )
);

// ============================================================================
// PORTFOLIO STORE
// ============================================================================

export interface PortfolioPosition {
  symbol: string;
  quantity: number;
  buyPrice: number;
  buyDate: number;
  notes?: string;
}

export interface PortfolioStore {
  positions: PortfolioPosition[];
  addPosition: (position: PortfolioPosition) => void;
  updatePosition: (symbol: string, position: Partial<PortfolioPosition>) => void;
  removePosition: (symbol: string) => void;
  clearPortfolio: () => void;
  getPosition: (symbol: string) => PortfolioPosition | undefined;
  getAllPositions: () => PortfolioPosition[];
  getTotalInvested: () => number;
}

export const usePortfolioStore = create<PortfolioStore>()(
  persist(
    (set, get) => ({
      positions: [],

      addPosition: (position: PortfolioPosition) => {
        set(state => {
          const exists = state.positions.find(p => p.symbol === position.symbol);
          if (exists) {
            // Update existing position
            return {
              positions: state.positions.map(p =>
                p.symbol === position.symbol ? { ...p, ...position } : p
              ),
            };
          }
          return {
            positions: [...state.positions, position],
          };
        });
      },

      updatePosition: (symbol: string, updates: Partial<PortfolioPosition>) => {
        set(state => ({
          positions: state.positions.map(p =>
            p.symbol === symbol ? { ...p, ...updates } : p
          ),
        }));
      },

      removePosition: (symbol: string) => {
        set(state => ({
          positions: state.positions.filter(p => p.symbol !== symbol),
        }));
      },

      clearPortfolio: () => {
        set({ positions: [] });
      },

      getPosition: (symbol: string) => {
        return get().positions.find(p => p.symbol === symbol);
      },

      getAllPositions: () => {
        return get().positions;
      },

      getTotalInvested: () => {
        return get().positions.reduce((sum, p) => sum + p.quantity * p.buyPrice, 0);
      },
    }),
    {
      name: 'nepse-portfolio',
    }
  )
);

// ============================================================================
// PRICE ALERT STORE
// ============================================================================

export interface PriceAlert {
  id: string;
  symbol: string;
  type: 'above' | 'below';
  targetPrice: number;
  isActive: boolean;
  createdAt: number;
  triggeredAt?: number;
}

interface AlertsStore {
  alerts: PriceAlert[];
  addAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  getSymbolAlerts: (symbol: string) => PriceAlert[];
  getAllAlerts: () => PriceAlert[];
  checkAlerts: (stocks: NepseStock[]) => PriceAlert[];
}

export const useAlertsStore = create<AlertsStore>()(
  persist(
    (set, get) => ({
      alerts: [],

      addAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => {
        const id = `alert-${Date.now()}`;
        set(state => ({
          alerts: [
            ...state.alerts,
            {
              ...alert,
              id,
              createdAt: Date.now(),
            },
          ],
        }));
      },

      removeAlert: (id: string) => {
        set(state => ({
          alerts: state.alerts.filter(a => a.id !== id),
        }));
      },

      toggleAlert: (id: string) => {
        set(state => ({
          alerts: state.alerts.map(a =>
            a.id === id ? { ...a, isActive: !a.isActive } : a
          ),
        }));
      },

      getSymbolAlerts: (symbol: string) => {
        return get().alerts.filter(a => a.symbol === symbol);
      },

      getAllAlerts: () => {
        return get().alerts;
      },

      checkAlerts: (stocks: NepseStock[]) => {
        const triggered: PriceAlert[] = [];
        const state = get();

        state.alerts.forEach(alert => {
          if (!alert.isActive) return;

          const stock = stocks.find(s => s.symbol === alert.symbol);
          if (!stock) return;

          let isTriggered = false;
          if (alert.type === 'above' && stock.ltp >= alert.targetPrice) {
            isTriggered = true;
          } else if (alert.type === 'below' && stock.ltp <= alert.targetPrice) {
            isTriggered = true;
          }

          if (isTriggered && !alert.triggeredAt) {
            triggered.push(alert);
            // Mark as triggered
            set(state => ({
              alerts: state.alerts.map(a =>
                a.id === alert.id ? { ...a, triggeredAt: Date.now() } : a
              ),
            }));
          }
        });

        return triggered;
      },
    }),
    {
      name: 'nepse-alerts',
    }
  )
);

// ============================================================================
// MARKET PREFERENCES STORE
// ============================================================================

interface MarketPreferences {
  theme: 'dark' | 'light';
  chartType: 'candlestick' | 'line' | 'bar';
  defaultTimeframe: string;
  enableNotifications: boolean;
  autoRefresh: boolean;
  refreshInterval: number;
  priceDecimals: number;
}

interface PreferencesStore {
  preferences: MarketPreferences;
  updatePreference: <K extends keyof MarketPreferences>(
    key: K,
    value: MarketPreferences[K]
  ) => void;
  getPreferences: () => MarketPreferences;
  reset: () => void;
}

const DEFAULT_PREFERENCES: MarketPreferences = {
  theme: 'dark',
  chartType: 'candlestick',
  defaultTimeframe: '1h',
  enableNotifications: true,
  autoRefresh: true,
  refreshInterval: 3000,
  priceDecimals: 2,
};

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set, get) => ({
      preferences: DEFAULT_PREFERENCES,

      updatePreference: <K extends keyof MarketPreferences>(
        key: K,
        value: MarketPreferences[K]
      ) => {
        set(state => ({
          preferences: {
            ...state.preferences,
            [key]: value,
          },
        }));
      },

      getPreferences: () => {
        return get().preferences;
      },

      reset: () => {
        set({ preferences: DEFAULT_PREFERENCES });
      },
    }),
    {
      name: 'nepse-preferences',
    }
  )
);

// ============================================================================
// COMBINED NEPSE STORE (FOR CONVENIENCE)
// ============================================================================

interface NepseStore {
  watchlist: () => WatchlistItem[];
  favorites: () => string[];
  portfolio: () => PortfolioPosition[];
  alerts: () => PriceAlert[];
  preferences: () => MarketPreferences;
}

export const useNepseStore = (): NepseStore => ({
  watchlist: () => useWatchlistStore(state => state.getWatchlist()),
  favorites: () => useFavoritesStore(state => state.getFavorites()),
  portfolio: () => usePortfolioStore(state => state.getAllPositions()),
  alerts: () => useAlertsStore(state => state.getAllAlerts()),
  preferences: () => usePreferencesStore(state => state.getPreferences()),
});
