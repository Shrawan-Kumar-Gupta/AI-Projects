/**
 * NEPSE Stock Detail API Route
 * GET /api/nepse/stocks/[symbol]
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchNepseStockBySymbol, fetchCandleData } from '@/services/nepse-api';

// Cache for stock data
const stockCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 2000; // 2 seconds

function getCachedData(key: string) {
  const cached = stockCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

function setCacheData(key: string, data: any) {
  stockCache.set(key, { data, timestamp: Date.now() });
}

export async function GET(
  request: NextRequest,
  { params }: { params: { symbol: string } }
) {
  const { symbol } = params;
  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || '1d';
  const includeChart = searchParams.get('chart') === 'true';

  try {
    // Fetch stock data
    const cacheKey = `stock-${symbol}`;
    let stockData = getCachedData(cacheKey);

    if (!stockData) {
      stockData = await fetchNepseStockBySymbol(symbol);
      if (stockData) {
        setCacheData(cacheKey, stockData);
      }
    }

    if (!stockData) {
      return NextResponse.json(
        { error: 'Stock not found' },
        { status: 404 }
      );
    }

    // Fetch chart data if requested
    let chartData = null;
    if (includeChart) {
      try {
        chartData = await fetchCandleData(symbol, period);
      } catch (error) {
        console.warn(`Failed to fetch chart data for ${symbol}:`, error);
      }
    }

    return NextResponse.json({
      data: stockData,
      chart: chartData,
      period,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error(`Error fetching NEPSE stock ${params.symbol}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch stock data' },
      { status: 500 }
    );
  }
}
