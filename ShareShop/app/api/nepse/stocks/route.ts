/**
 * NEPSE Live Stocks API Route
 * GET /api/nepse/stocks
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  fetchAllNepseStocks,
  getTopGainers,
  getTopLosers,
  getMostActive,
} from '@/services/nepse-api';

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 3000; // 3 seconds

function getCachedData(key: string) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

function setCacheData(key: string, data: any) {
  cache.set(key, { data, timestamp: Date.now() });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'all';
  const limit = parseInt(searchParams.get('limit') || '100');

  try {
    const cacheKey = `stocks-${type}-${limit}`;
    const cached = getCachedData(cacheKey);
    if (cached) {
      return NextResponse.json({
        data: cached,
        cached: true,
        timestamp: Date.now(),
      });
    }

    let data;

    switch (type) {
      case 'gainers':
        data = await getTopGainers(limit);
        break;
      case 'losers':
        data = await getTopLosers(limit);
        break;
      case 'active':
        data = await getMostActive(limit);
        break;
      case 'all':
      default:
        data = await fetchAllNepseStocks();
        break;
    }

    setCacheData(cacheKey, data);

    return NextResponse.json({
      data,
      cached: false,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error fetching NEPSE stocks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stock data' },
      { status: 500 }
    );
  }
}
