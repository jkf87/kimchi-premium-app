import { IPriceData, IApiError } from './index';

/**
 * Generic interface for cryptocurrency exchange APIs
 * Implements SOLID principles - Interface Segregation Principle
 */
export interface ICryptoExchangeAPI {
  /**
   * Get current price data for a specific symbol
   * @param symbol - The cryptocurrency symbol (e.g., 'BTCUSDT', 'KRW-BTC')
   * @returns Promise<IPriceData> - Price data for the symbol
   * @throws IApiError - When API request fails
   */
  getPrice(symbol: string): Promise<IPriceData>;

  /**
   * Get price data for multiple symbols
   * @param symbols - Array of cryptocurrency symbols
   * @returns Promise<IPriceData[]> - Array of price data
   * @throws IApiError - When API request fails
   */
  getPrices(symbols: string[]): Promise<IPriceData[]>;

  /**
   * Get all available trading pairs
   * @returns Promise<string[]> - Array of available symbols
   * @throws IApiError - When API request fails
   */
  getAvailableSymbols(): Promise<string[]>;

  /**
   * Get 24-hour ticker statistics
   * @param symbol - The cryptocurrency symbol
   * @returns Promise<IPriceData> - 24-hour ticker data
   * @throws IApiError - When API request fails
   */
  get24HourTicker(symbol: string): Promise<IPriceData>;

  /**
   * Check if the exchange API is healthy and responsive
   * @returns Promise<boolean> - True if API is healthy
   */
  isHealthy(): Promise<boolean>;
}

/**
 * Interface for exchange rate APIs
 */
export interface IExchangeRateAPI {
  /**
   * Get current USD to KRW exchange rate
   * @returns Promise<number> - Current USD/KRW rate
   * @throws IApiError - When API request fails
   */
  getUsdToKrw(): Promise<number>;

  /**
   * Get exchange rates for multiple currencies
   * @param base - Base currency (default: 'USD')
   * @param currencies - Array of target currencies
   * @returns Promise<Record<string, number>> - Exchange rates
   * @throws IApiError - When API request fails
   */
  getRates(base?: string, currencies?: string[]): Promise<Record<string, number>>;

  /**
   * Check if the exchange rate API is healthy and responsive
   * @returns Promise<boolean> - True if API is healthy
   */
  isHealthy(): Promise<boolean>;
}

/**
 * Configuration interface for API clients
 */
export interface IApiConfig {
  baseUrl: string;
  timeout: number;
  retryCount: number;
  retryDelay: number;
  apiKey?: string;
}

/**
 * HTTP client interface for making API requests
 */
export interface IHttpClient {
  get<T>(url: string, config?: any): Promise<T>;
  post<T>(url: string, data?: any, config?: any): Promise<T>;
  put<T>(url: string, data?: any, config?: any): Promise<T>;
  delete<T>(url: string, config?: any): Promise<T>;
}

/**
 * Cache interface for API responses
 */
export interface IApiCache {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  has(key: string): Promise<boolean>;
}

/**
 * Rate limiter interface for API calls
 */
export interface IRateLimiter {
  canMakeRequest(identifier: string): Promise<boolean>;
  recordRequest(identifier: string): Promise<void>;
  getRemainingRequests(identifier: string): Promise<number>;
  getResetTime(identifier: string): Promise<Date>;
}