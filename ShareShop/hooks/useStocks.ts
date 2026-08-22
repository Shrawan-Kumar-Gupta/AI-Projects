'use client';

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { Stock, MarketIndex, NewsArticle } from '@/types';
import { MOCK_STOCKS, MOCK_MARKET_INDICES, MOCK_CALENDAR_EVENTS } from '@/services/api-config';

// Mock API functions - Replace with real API calls
const fetchStocks = async (): Promise<Stock[]> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));
  return MOCK_STOCKS;
};

const fetchStockBySymbol = async (symbol: string): Promise<Stock | null> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return MOCK_STOCKS.find((s) => s.symbol === symbol) || null;
};

const fetchMarketIndices = async (): Promise<MarketIndex[]> => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return MOCK_MARKET_INDICES;
};

const searchStocks = async (query: string): Promise<Stock[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const q = query.toLowerCase();
  return MOCK_STOCKS.filter(
    (s) =>
      s.symbol.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q)
  );
};

// Custom hooks
export const useStocks = (): UseQueryResult<Stock[], Error> => {
  return useQuery({
    queryKey: ['stocks'],
    queryFn: fetchStocks,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useStockBySymbol = (symbol: string): UseQueryResult<Stock | null, Error> => {
  return useQuery({
    queryKey: ['stock', symbol],
    queryFn: () => fetchStockBySymbol(symbol),
    enabled: !!symbol,
    staleTime: 1000 * 60 * 5,
  });
};

export const useMarketIndices = (): UseQueryResult<MarketIndex[], Error> => {
  return useQuery({
    queryKey: ['market-indices'],
    queryFn: fetchMarketIndices,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useSearchStocks = (query: string): UseQueryResult<Stock[], Error> => {
  return useQuery({
    queryKey: ['search-stocks', query],
    queryFn: () => searchStocks(query),
    enabled: query.length > 0,
    staleTime: 1000 * 60 * 5,
  });
};
