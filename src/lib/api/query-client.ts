import { QueryClient } from '@tanstack/react-query';
import { IApiError } from '@/types';

/**
 * Query Client Configuration for API Caching
 * Implements caching strategy following performance best practices
 */

/**
 * Default query options for all queries
 */
const defaultQueryOptions = {
  // Stale time: 30 seconds for crypto data (high frequency updates needed)
  staleTime: 30 * 1000,

  // Cache time: 5 minutes for inactive queries
  gcTime: 5 * 60 * 1000,

  // Retry configuration for failed requests
  retry: (failureCount: number, error: any) => {
    // Don't retry for client errors (4xx)
    if (error?.code?.startsWith('4')) return false;

    // Retry up to 3 times for server errors and network issues
    return failureCount < 3;
  },

  // Retry delay with exponential backoff
  retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000),

  // Refetch on window focus for real-time data
  refetchOnWindowFocus: true,

  // Refetch on network reconnection
  refetchOnReconnect: true,

  // Don't refetch on mount if data is fresh
  refetchOnMount: false,
};

/**
 * Create and configure React Query client
 */
export const createQueryClient = (): QueryClient => {
  return new QueryClient({
    defaultOptions: {
      queries: defaultQueryOptions,
      mutations: {
        retry: false,
        onError: (error: any) => {
          console.error('Mutation error:', error);
        },
      },
    },
  });
};

/**
 * Query key factory for consistent cache key generation
 * Follows the pattern: [service, method, ...params]
 */
export const queryKeys = {
  // Binance queries
  binance: {
    all: ['binance'] as const,
    price: (symbol: string) => [...queryKeys.binance.all, 'price', symbol] as const,
    prices: (symbols: string[]) => [...queryKeys.binance.all, 'prices', symbols] as const,
    ticker: (symbol: string) => [...queryKeys.binance.all, 'ticker', symbol] as const,
    symbols: () => [...queryKeys.binance.all, 'symbols'] as const,
    health: () => [...queryKeys.binance.all, 'health'] as const,
  },

  // Upbit queries
  upbit: {
    all: ['upbit'] as const,
    price: (symbol: string) => [...queryKeys.upbit.all, 'price', symbol] as const,
    prices: (symbols: string[]) => [...queryKeys.upbit.all, 'prices', symbols] as const,
    ticker: (symbol: string) => [...queryKeys.upbit.all, 'ticker', symbol] as const,
    symbols: () => [...queryKeys.upbit.all, 'symbols'] as const,
    health: () => [...queryKeys.upbit.all, 'health'] as const,
  },

  // Exchange rate queries
  exchangeRate: {
    all: ['exchange-rate'] as const,
    usdKrw: () => [...queryKeys.exchangeRate.all, 'usd-krw'] as const,
    rates: (base: string, currencies?: string[]) =>
      [...queryKeys.exchangeRate.all, 'rates', base, currencies] as const,
    health: () => [...queryKeys.exchangeRate.all, 'health'] as const,
  },

  // Kimchi premium queries
  kimchiPremium: {
    all: ['kimchi-premium'] as const,
    premium: (symbol: string) => [...queryKeys.kimchiPremium.all, 'premium', symbol] as const,
    premiums: (symbols: string[]) => [...queryKeys.kimchiPremium.all, 'premiums', symbols] as const,
    history: (symbol: string, period: string) =>
      [...queryKeys.kimchiPremium.all, 'history', symbol, period] as const,
  },

  // Price data queries
  priceData: {
    all: ['price-data'] as const,
    realtime: (symbols: string[]) => [...queryKeys.priceData.all, 'realtime', symbols] as const,
    historical: (symbol: string, period: string) =>
      [...queryKeys.priceData.all, 'historical', symbol, period] as const,
  },
};

/**
 * Query options factory for different data types
 */
export const queryOptions = {
  // Real-time price data (very frequent updates)
  realtime: {
    staleTime: 5 * 1000, // 5 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 1000, // Auto-refetch every 5 seconds
  },

  // Price data (frequent updates)
  priceData: {
    staleTime: 15 * 1000, // 15 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 15 * 1000, // Auto-refetch every 15 seconds
  },

  // Exchange rates (less frequent updates)
  exchangeRate: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchInterval: 5 * 60 * 1000, // Auto-refetch every 5 minutes
  },

  // Static data (symbols, market info)
  static: {
    staleTime: 60 * 60 * 1000, // 1 hour
    gcTime: 24 * 60 * 60 * 1000, // 24 hours
    refetchInterval: false, // No auto-refetch
  },

  // Health checks
  health: {
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 60 * 1000, // Auto-refetch every 1 minute
  },
};

/**
 * Error handler for queries
 */
export const handleQueryError = (error: any): IApiError => {
  if (error && typeof error === 'object' && 'message' in error) {
    return error as IApiError;
  }

  return {
    message: error?.toString() || 'An unknown error occurred',
    code: 'UNKNOWN_ERROR',
    timestamp: new Date(),
  };
};

/**
 * Success handler for queries
 */
export const handleQuerySuccess = (data: any, queryKey: any[]) => {
  console.log(`Query success for ${queryKey.join('/')}: `, {
    dataSize: Array.isArray(data) ? data.length : 1,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Mutation options for data modifications
 */
export const mutationOptions = {
  onError: (error: any, variables: any, context: any) => {
    console.error('Mutation failed:', {
      error: handleQueryError(error),
      variables,
      context,
    });
  },
  onSuccess: (data: any, variables: any, context: any) => {
    console.log('Mutation succeeded:', {
      data,
      variables,
      context,
    });
  },
};