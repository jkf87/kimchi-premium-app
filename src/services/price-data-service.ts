import { ICryptoExchangeAPI, IExchangeRateAPI } from '@/types/api';
import { IPriceData, IKimchiPremium, IApiError } from '@/types';
import { KimchiPremiumService } from './kimchi-premium.service';

/**
 * Price Data Service
 * Handles real-time price updates, calculations, and data normalization
 * Follows SOLID principles and implements caching strategies
 */
export class PriceDataService {
  private binanceAPI: ICryptoExchangeAPI;
  private upbitAPI: ICryptoExchangeAPI;
  private exchangeRateAPI: IExchangeRateAPI;
  private kimchiPremiumService: KimchiPremiumService;
  private priceCache: Map<string, IPriceData> = new Map();
  private premiumCache: Map<string, IKimchiPremium> = new Map();
  private lastUpdateTime: Date | null = null;

  constructor(
    binanceAPI: ICryptoExchangeAPI,
    upbitAPI: ICryptoExchangeAPI,
    exchangeRateAPI: IExchangeRateAPI,
    kimchiPremiumService: KimchiPremiumService
  ) {
    this.binanceAPI = binanceAPI;
    this.upbitAPI = upbitAPI;
    this.exchangeRateAPI = exchangeRateAPI;
    this.kimchiPremiumService = kimchiPremiumService;
  }

  /**
   * Get real-time price data for multiple symbols
   * @param symbols - Array of cryptocurrency symbols
   * @returns Promise<IPriceData[]> - Array of current price data
   */
  async getRealTimePrices(symbols: string[]): Promise<IPriceData[]> {
    try {
      const [binancePrices, upbitPrices] = await Promise.all([
        this.binanceAPI.getPrices(symbols),
        this.upbitAPI.getPrices(symbols),
      ]);

      // Update cache
      this.updatePriceCache(binancePrices);
      this.updatePriceCache(upbitPrices);
      this.lastUpdateTime = new Date();

      // Merge and normalize data
      return this.mergePriceData(binancePrices, upbitPrices);
    } catch (error) {
      throw this.handleServiceError(error, 'getRealTimePrices', symbols.join(','));
    }
  }

  /**
   * Get real-time kimchi premiums for multiple symbols
   * @param symbols - Array of cryptocurrency symbols
   * @returns Promise<IKimchiPremium[]> - Array of current kimchi premiums
   */
  async getRealTimePremiums(symbols: string[]): Promise<IKimchiPremium[]> {
    try {
      const premiums = await this.kimchiPremiumService.calculatePremiums(symbols);

      // Update premium cache
      premiums.forEach(premium => {
        this.premiumCache.set(premium.symbol, premium);
      });

      return premiums;
    } catch (error) {
      throw this.handleServiceError(error, 'getRealTimePremiums', symbols.join(','));
    }
  }

  /**
   * Calculate price change percentage over 24 hours
   * @param currentPrice - Current price data
   * @param previousPrice - Previous price data (24h ago)
   * @returns number - Percentage change
   */
  calculatePriceChangePercentage(currentPrice: IPriceData, previousPrice: IPriceData): number {
    if (previousPrice.price === 0) return 0;
    return ((currentPrice.price - previousPrice.price) / previousPrice.price) * 100;
  }

  /**
   * Calculate volume-weighted average price (VWAP)
   * @param priceData - Array of price data points
   * @returns number - Volume-weighted average price
   */
  calculateVWAP(priceData: IPriceData[]): number {
    if (priceData.length === 0) return 0;

    const totalValueVolume = priceData.reduce((sum, data) => sum + (data.price * data.volume), 0);
    const totalVolume = priceData.reduce((sum, data) => sum + data.volume, 0);

    return totalVolume > 0 ? totalValueVolume / totalVolume : 0;
  }

  /**
   * Normalize price data between different exchanges
   * @param priceData - Array of price data from different exchanges
   * @returns IPriceData[] - Normalized price data
   */
  normalizePriceData(priceData: IPriceData[]): IPriceData[] {
    return priceData.map(data => ({
      ...data,
      // Normalize timestamp to remove milliseconds for consistency
      timestamp: new Date(Math.floor(data.timestamp.getTime() / 1000) * 1000),
      // Round price to appropriate decimal places
      price: this.roundPrice(data.price, data.symbol),
      // Ensure volume is positive
      volume: Math.max(0, data.volume),
    }));
  }

  /**
   * Get cached price data for a symbol
   * @param symbol - The cryptocurrency symbol
   * @param exchange - The exchange name (optional)
   * @returns IPriceData | null - Cached price data or null if not found
   */
  getCachedPrice(symbol: string, exchange?: 'binance' | 'upbit'): IPriceData | null {
    const key = exchange ? `${exchange}-${symbol}` : symbol;
    return this.priceCache.get(key) || null;
  }

  /**
   * Get cached kimchi premium for a symbol
   * @param symbol - The cryptocurrency symbol
   * @returns IKimchiPremium | null - Cached premium data or null if not found
   */
  getCachedPremium(symbol: string): IKimchiPremium | null {
    return this.premiumCache.get(symbol) || null;
  }

  /**
   * Check if cached data is still valid
   * @param maxAgeSeconds - Maximum age in seconds (default: 60)
   * @returns boolean - True if cache is valid
   */
  isCacheValid(maxAgeSeconds: number = 60): boolean {
    if (!this.lastUpdateTime) return false;

    const ageMs = Date.now() - this.lastUpdateTime.getTime();
    return ageMs <= maxAgeSeconds * 1000;
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.priceCache.clear();
    this.premiumCache.clear();
    this.lastUpdateTime = null;
  }

  /**
   * Get market statistics for a symbol
   * @param symbol - The cryptocurrency symbol
   * @returns Promise<MarketStats> - Market statistics
   */
  async getMarketStats(symbol: string): Promise<{
    symbol: string;
    binanceData: IPriceData;
    upbitData: IPriceData;
    premium: IKimchiPremium;
    volumeRatio: number;
    priceSpread: number;
    priceSpreadPercentage: number;
  }> {
    try {
      const [binanceData, upbitData, premium] = await Promise.all([
        this.binanceAPI.get24HourTicker(symbol),
        this.upbitAPI.get24HourTicker(symbol),
        this.kimchiPremiumService.calculatePremium(symbol),
      ]);

      const volumeRatio = binanceData.volume > 0 ? upbitData.volume / binanceData.volume : 0;
      const priceSpread = Math.abs(premium.upbit_price_usd - premium.binance_price_usd);
      const priceSpreadPercentage = (priceSpread / premium.binance_price_usd) * 100;

      return {
        symbol,
        binanceData,
        upbitData,
        premium,
        volumeRatio,
        priceSpread,
        priceSpreadPercentage,
      };
    } catch (error) {
      throw this.handleServiceError(error, 'getMarketStats', symbol);
    }
  }

  /**
   * Update price cache with new data
   * @private
   */
  private updatePriceCache(priceData: IPriceData[]): void {
    priceData.forEach(data => {
      const key = `${data.exchange}-${data.symbol}`;
      this.priceCache.set(key, data);
      // Also store without exchange prefix for general lookup
      this.priceCache.set(data.symbol, data);
    });
  }

  /**
   * Merge price data from different exchanges
   * @private
   */
  private mergePriceData(binancePrices: IPriceData[], upbitPrices: IPriceData[]): IPriceData[] {
    const allPrices = [...binancePrices, ...upbitPrices];
    return this.normalizePriceData(allPrices);
  }

  /**
   * Round price to appropriate decimal places based on symbol
   * @private
   */
  private roundPrice(price: number, symbol: string): number {
    // High-value coins (like BTC) - 2 decimal places
    if (price > 1000) {
      return Math.round(price * 100) / 100;
    }
    // Medium-value coins - 4 decimal places
    else if (price > 1) {
      return Math.round(price * 10000) / 10000;
    }
    // Low-value coins - 6 decimal places
    else {
      return Math.round(price * 1000000) / 1000000;
    }
  }

  /**
   * Handle and format service errors
   * @private
   */
  private handleServiceError(error: any, method: string, params?: string): IApiError {
    const baseError: IApiError = {
      message: `PriceDataService error in ${method}${params ? ` for ${params}` : ''}`,
      code: 'PRICE_DATA_SERVICE_ERROR',
      timestamp: new Date(),
    };

    if (error && typeof error === 'object') {
      if ('code' in error) {
        baseError.code = error.code;
      }
      if ('message' in error) {
        baseError.message = `${baseError.message}: ${error.message}`;
      }
    } else {
      baseError.message = `${baseError.message}: ${error?.toString() || 'Unknown error'}`;
    }

    return baseError;
  }
}

/**
 * Factory function to create PriceDataService with all dependencies
 */
export const createPriceDataService = (
  binanceAPI: ICryptoExchangeAPI,
  upbitAPI: ICryptoExchangeAPI,
  exchangeRateAPI: IExchangeRateAPI,
  kimchiPremiumService: KimchiPremiumService
): PriceDataService => {
  return new PriceDataService(binanceAPI, upbitAPI, exchangeRateAPI, kimchiPremiumService);
};