/**
 * NEPSE Indices API Route
 * GET /api/nepse/indices
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchNepseIndices, fetchMarketOverview } from '@/services/nepse-api';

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
  try {
    // Get indices
    const indicesCacheKey = 'indices';
    let indicesData = getCachedData(indicesCacheKey);
    if (!indicesData) {
      indicesData = await fetchNepseIndices();
      setCacheData(indicesCacheKey, indicesData);
    }

    // Get market overview
    const overviewCacheKey = 'market-overview';
    let overviewData = getCachedData(overviewCacheKey);
    if (!overviewData) {
      overviewData = await fetchMarketOverview();
      setCacheData(overviewCacheKey, overviewData);
    }

    return NextResponse.json({
      indices: indicesData,
      overview: overviewData,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error fetching NEPSE indices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch indices data' },
      { status: 500 }
    );
  }
}
