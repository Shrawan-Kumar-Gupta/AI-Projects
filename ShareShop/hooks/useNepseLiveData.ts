/**
 * NEPSE Data Hooks
 * Custom React hooks for NEPSE stock and market data
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback, useRef, useState } from 'react';
import {
  NepseStock,
  NepseIndex,
  NepseMarketData,
  CandleData,
  SectorPerformance,
} from '@/types';
import {
  fetchAllNepseStocks,
  fetchNepseStockBySymbol,
  fetchNepseIndices,
  fetchMarketOverview,
  fetchCandleData,
  searchNepseStocks,
  getTopGainers,
  getTopLosers,
  getMostActive,
  getSectorPerformance,
  NepsePriceSimulator,
} from '@/services/nepse-api';
import { getNepseLiveDataService } from '@/services/websocket';

// ============================================================================
// LIVE MARKET DATA HOOK
// ============================================================================

export const useNepseLiveData = () => {
  return useQuery({
    queryKey: ['nepse-live-data'],
    queryFn: fetchMarketOverview,
    staleTime: 5 * 1000, // 5 seconds
    gcTime: 10 * 1000, // 10 seconds
    refetchInterval: 3000, // Refetch every 3 seconds
  });
};

// ============================================================================
// ALL STOCKS HOOK
// ============================================================================

export const useNepseAllStocks = () => {
  const queryClient = useQueryClient();
  const simulatorRef = useRef<NepsePriceSimulator | null>(null);

  return useQuery({
    queryKey: ['nepse-stocks'],
    queryFn: fetchAllNepseStocks,
    staleTime: 3 * 1000, // 3 seconds
    gcTime: 10 * 1000,
    refetchInterval: 3000,
  });
};

// ============================================================================
// INDIVIDUAL STOCK HOOK
// ============================================================================

interface UseNepseStockOptions {
  enableLiveUpdates?: boolean;
  pollInterval?: number;
}

export const useNepseStock = (symbol: string, options: UseNepseStockOptions = {}) => {
  const { enableLiveUpdates = true, pollInterval = 3000 } = options;
  const queryClient = useQueryClient();
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const query = useQuery({
    queryKey: ['nepse-stock', symbol],
    queryFn: () => fetchNepseStockBySymbol(symbol),
    staleTime: 2 * 1000, // 2 seconds
    gcTime: 10 * 1000,
    refetchInterval: pollInterval,
  });

  // Set up live updates
  useEffect(() => {
    if (!enableLiveUpdates || !symbol) return;

    const liveDataService = getNepseLiveDataService();

    // Subscribe to live updates
    unsubscribeRef.current = liveDataService.subscribe(symbol, (updatedData) => {
      // Update cache with live data
      queryClient.setQueryData(['nepse-stock', symbol], updatedData);
    });

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [symbol, enableLiveUpdates, queryClient]);

  return query;
};

// ============================================================================
// INDICES HOOK
// ============================================================================

export const useNepseIndices = () => {
  return useQuery({
    queryKey: ['nepse-indices'],
    queryFn: fetchNepseIndices,
    staleTime: 3 * 1000, // 3 seconds
    gcTime: 10 * 1000,
    refetchInterval: 3000,
  });
};

// ============================================================================
// CANDLESTICK DATA HOOK
// ============================================================================

interface UseCandleDataOptions {
  period?: string;
}

export const useCandleData = (
  symbol: string,
  options: UseCandleDataOptions = {}
) => {
  const { period = '1h' } = options;

  return useQuery({
    queryKey: ['candle-data', symbol, period],
    queryFn: () => fetchCandleData(symbol, period),
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    enabled: !!symbol,
  });
};

// ============================================================================
// TOP GAINERS HOOK
// ============================================================================

export const useTopGainers = (limit: number = 10) => {
  return useQuery({
    queryKey: ['top-gainers', limit],
    queryFn: () => getTopGainers(limit),
    staleTime: 5 * 1000, // 5 seconds
    gcTime: 10 * 1000,
    refetchInterval: 5000,
  });
};

// ============================================================================
// TOP LOSERS HOOK
// ============================================================================

export const useTopLosers = (limit: number = 10) => {
  return useQuery({
    queryKey: ['top-losers', limit],
    queryFn: () => getTopLosers(limit),
    staleTime: 5 * 1000, // 5 seconds
    gcTime: 10 * 1000,
    refetchInterval: 5000,
  });
};

// ============================================================================
// MOST ACTIVE HOOK
// ============================================================================

export const useMostActive = (limit: number = 10) => {
  return useQuery({
    queryKey: ['most-active', limit],
    queryFn: () => getMostActive(limit),
    staleTime: 5 * 1000, // 5 seconds
    gcTime: 10 * 1000,
    refetchInterval: 5000,
  });
};

// ============================================================================
// SEARCH STOCKS HOOK
// ============================================================================

export const useSearchNepseStocks = (query: string) => {
  return useQuery({
    queryKey: ['search-nepse', query],
    queryFn: () => searchNepseStocks(query),
    staleTime: 10 * 1000, // 10 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: query.length > 0,
  });
};

// ============================================================================
// SECTOR PERFORMANCE HOOK
// ============================================================================

export const useSectorPerformance = () => {
  return useQuery({
    queryKey: ['sector-performance'],
    queryFn: getSectorPerformance,
    staleTime: 10 * 1000, // 10 seconds
    gcTime: 10 * 1000,
    refetchInterval: 10000,
  });
};

// ============================================================================
// CUSTOM HOOKS FOR SPECIFIC USE CASES
// ============================================================================

/**
 * Hook to track multiple stocks with live updates
 */
export const useNepseStocksLiveTracking = (symbols: string[]) => {
  const queryClient = useQueryClient();
  const unsubscribesRef = useRef<Record<string, () => void>>({});

  // Fetch initial data
  const queries = symbols.map(symbol =>
    useQuery({
      queryKey: ['nepse-stock', symbol],
      queryFn: () => fetchNepseStockBySymbol(symbol),
      staleTime: 2 * 1000,
      gcTime: 10 * 1000,
    })
  );

  // Set up live updates
  useEffect(() => {
    const liveDataService = getNepseLiveDataService();

    symbols.forEach(symbol => {
      if (!unsubscribesRef.current[symbol]) {
        unsubscribesRef.current[symbol] = liveDataService.subscribe(
          symbol,
          (updatedData) => {
            queryClient.setQueryData(['nepse-stock', symbol], updatedData);
          }
        );
      }
    });

    return () => {
      Object.values(unsubscribesRef.current).forEach(unsub => unsub());
      unsubscribesRef.current = {};
    };
  }, [symbols, queryClient]);

  return queries;
};

/**
 * Hook to get price change animation data
 */
export const usePriceChangeAnimation = (symbol: string) => {
  const previousPriceRef = useRef<number | null>(null);
  const [isIncreasing, setIsIncreasing] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const { data: stock } = useNepseStock(symbol);

  useEffect(() => {
    if (!stock) return;

    if (previousPriceRef.current !== null) {
      setIsIncreasing(stock.ltp > previousPriceRef.current);

      // Reset animation after delay
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setIsIncreasing(false);
      }, 1000);
    }

    previousPriceRef.current = stock.ltp;

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [stock?.ltp]);

  return {
    isIncreasing,
    price: stock?.ltp,
    percentChange: stock?.percentChange,
  };
};

/**
 * Hook to invalidate NEPSE queries
 */
export const useInvalidateNepseQueries = () => {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['nepse-'] });
  }, [queryClient]);
};

/**
 * Hook to prefetch NEPSE data
 */
export const usePrefetchNepseData = () => {
  const queryClient = useQueryClient();

  return useCallback(
    async (symbols: string[]) => {
      await Promise.all([
        queryClient.prefetchQuery({
          queryKey: ['nepse-stocks'],
          queryFn: fetchAllNepseStocks,
        }),
        queryClient.prefetchQuery({
          queryKey: ['nepse-indices'],
          queryFn: fetchNepseIndices,
        }),
        ...symbols.map(symbol =>
          queryClient.prefetchQuery({
            queryKey: ['nepse-stock', symbol],
            queryFn: () => fetchNepseStockBySymbol(symbol),
          })
        ),
      ]);
    },
    [queryClient]
  );
};
