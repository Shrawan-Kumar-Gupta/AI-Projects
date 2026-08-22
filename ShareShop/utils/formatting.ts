// Format utilities
export const formatCurrency = (value: number | undefined, showPlus = false): string => {
  if (value === undefined || value === null) return '-';
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);

  if (showPlus && value > 0) {
    return '+' + formatted;
  }
  return formatted;
};

export const formatPercent = (value: number | undefined, showPlus = false): string => {
  if (value === undefined || value === null) return '-';
  const formatted = value.toFixed(2);
  if (showPlus && value > 0) {
    return '+' + formatted + '%';
  }
  return formatted + '%';
};

export const formatNumber = (value: number | undefined, decimals = 0): string => {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

export const formatCompactNumber = (value: number | undefined): string => {
  if (value === undefined || value === null) return '-';

  if (value >= 1e9) {
    return (value / 1e9).toFixed(2) + 'B';
  }
  if (value >= 1e6) {
    return (value / 1e6).toFixed(2) + 'M';
  }
  if (value >= 1e3) {
    return (value / 1e3).toFixed(2) + 'K';
  }
  return formatNumber(value, 2);
};

export const formatLargeNumber = (value: number | undefined): string => {
  if (value === undefined || value === null) return '-';

  const absValue = Math.abs(value);
  let divisor = 1;
  let suffix = '';

  if (absValue >= 1e9) {
    divisor = 1e9;
    suffix = 'B';
  } else if (absValue >= 1e6) {
    divisor = 1e6;
    suffix = 'M';
  } else if (absValue >= 1e3) {
    divisor = 1e3;
    suffix = 'K';
  }

  const result = value / divisor;
  const formatted = Math.abs(result) >= 10 ? result.toFixed(1) : result.toFixed(2);

  return formatted + suffix;
};

export const formatDate = (timestamp: number, format: 'short' | 'long' = 'short'): string => {
  const date = new Date(timestamp * 1000);

  if (format === 'short') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date);
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
};

export const formatDateTime = (timestamp: number): string => {
  return formatDate(timestamp, 'long') + ' ' + formatTime(timestamp);
};

export const getRelativeTime = (timestamp: number): string => {
  const now = Date.now() / 1000;
  const diff = now - timestamp;

  if (diff < 60) return 'Just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
  
  return formatDate(timestamp);
};

// Calculation utilities
export const calculatePercentChange = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  return ((current - previous) / Math.abs(previous)) * 100;
};

export const calculateReturn = (buyPrice: number, sellPrice: number): number => {
  return ((sellPrice - buyPrice) / buyPrice) * 100;
};

export const calculatePriceTarget = (
  currentPrice: number,
  targetPercent: number
): number => {
  return currentPrice * (1 + targetPercent / 100);
};

export const calculateWeightedAverage = (prices: number[], weights: number[]): number => {
  const sum = prices.reduce((acc, price, i) => acc + price * weights[i], 0);
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  return sum / totalWeight;
};

export const calculateVolatility = (prices: number[]): number => {
  if (prices.length < 2) return 0;

  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance =
    prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
  return Math.sqrt(variance);
};

export const calculateMovingAverage = (prices: number[], period: number): number[] => {
  if (prices.length < period) return [];

  return prices.map((_, i) => {
    if (i < period - 1) return 0;
    const slice = prices.slice(i - period + 1, i + 1);
    return slice.reduce((a, b) => a + b, 0) / period;
  });
};

export const calculateRSI = (prices: number[], period: number = 14): number[] => {
  if (prices.length < period + 1) return [];

  const changes = prices.slice(1).map((price, i) => price - prices[i]);
  const gains = changes.map((c) => (c > 0 ? c : 0));
  const losses = changes.map((c) => (c < 0 ? -c : 0));

  const avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  const rsiValues: number[] = [];

  for (let i = period; i < prices.length; i++) {
    const gain = gains[i - 1];
    const loss = losses[i - 1];

    const newAvgGain = (avgGain * (period - 1) + gain) / period;
    const newAvgLoss = (avgLoss * (period - 1) + loss) / period;

    const rs = newAvgLoss === 0 ? 100 : newAvgGain / newAvgLoss;
    const rsi = 100 - 100 / (1 + rs);
    rsiValues.push(rsi);
  }

  return rsiValues;
};

// String utilities
export const capitalizeWords = (str: string): string => {
  return str
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const truncateString = (str: string, length: number): string => {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
};

export const generateSlug = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
};

// Validation utilities
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidSymbol = (symbol: string): boolean => {
  const symbolRegex = /^[A-Z]{1,5}$/;
  return symbolRegex.test(symbol);
};

export const isMarketOpen = (): boolean => {
  const now = new Date();
  const day = now.getDay();
  const hours = now.getHours();
  const minutes = now.getMinutes();

  // Market is closed on weekends
  if (day === 0 || day === 6) return false;

  // Market hours: 9:30 AM - 4:00 PM ET
  const timeInMinutes = hours * 60 + minutes;
  const marketOpen = 9.5 * 60; // 9:30 AM
  const marketClose = 16 * 60; // 4:00 PM

  return timeInMinutes >= marketOpen && timeInMinutes < marketClose;
};

// Array utilities
export const sortArrayByProperty = <T extends object>(
  arr: T[],
  property: keyof T,
  ascending = true
): T[] => {
  return [...arr].sort((a, b) => {
    const aVal = a[property];
    const bVal = b[property];

    if (aVal < bVal) return ascending ? -1 : 1;
    if (aVal > bVal) return ascending ? 1 : -1;
    return 0;
  });
};

export const groupByProperty = <T extends object>(
  arr: T[],
  property: keyof T
): Record<string, T[]> => {
  return arr.reduce((groups, item) => {
    const key = String(item[property]);
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {} as Record<string, T[]>);
};

export const removeDuplicates = <T>(arr: T[]): T[] => {
  return [...new Set(arr)];
};

// Color utilities
export const getColorForChange = (change: number): string => {
  if (change > 0) return 'text-success';
  if (change < 0) return 'text-danger';
  return 'text-dark-text';
};

export const getBgColorForChange = (change: number): string => {
  if (change > 0) return 'bg-success/10';
  if (change < 0) return 'bg-danger/10';
  return 'bg-dark-surface';
};

export const getColorClass = (value: number, zeroColor = 'text-dark-text'): string => {
  if (value > 0) return 'text-success';
  if (value < 0) return 'text-danger';
  return zeroColor;
};

// API utilities
export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const retryAsync = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> => {
  let lastError: Error | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        await delay(delayMs * Math.pow(2, i)); // Exponential backoff
      }
    }
  }

  throw lastError || new Error('Max retries exceeded');
};
