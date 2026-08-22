/**
 * NEPSE Search API Route
 * GET /api/nepse/search?q=query
 */

import { NextRequest, NextResponse } from 'next/server';
import { searchNepseStocks } from '@/services/nepse-api';

const searchCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 10000; // 10 seconds

function getCachedData(key: string) {
  const cached = searchCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

function setCacheData(key: string, data: any) {
  searchCache.set(key, { data, timestamp: Date.now() });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';

  if (!query || query.length < 1) {
    return NextResponse.json({
      results: [],
      query: '',
    });
  }

  try {
    const cacheKey = `search-${query.toLowerCase()}`;
    let results = getCachedData(cacheKey);

    if (!results) {
      results = await searchNepseStocks(query);
      setCacheData(cacheKey, results);
    }

    return NextResponse.json({
      results,
      query,
      count: results.length,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error searching NEPSE stocks:', error);
    return NextResponse.json(
      { error: 'Search failed', results: [] },
      { status: 500 }
    );
  }
}
