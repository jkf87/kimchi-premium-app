import { ICryptoExchangeAPI, IExchangeRateAPI } from '@/types/api';
import { IPriceData, IKimchiPremium, IApiError } from '@/types';

/**
 * Kimchi Premium Service
 * Implements business logic for calculating cryptocurrency kimchi premiums
 * Follows SOLID principles - Single Responsibility Principle
 */
export class KimchiPremiumService {
  private binanceAPI: ICryptoExchangeAPI;
  private upbitAPI: ICryptoExchangeAPI;
  private exchangeRateAPI: IExchangeRateAPI;

  constructor(
    binanceAPI: ICryptoExchangeAPI,
    upbitAPI: ICryptoExchangeAPI,
    exchangeRateAPI: IExchangeRateAPI
  ) {
    this.binanceAPI = binanceAPI;
    this.upbitAPI = upbitAPI;
    this.exchangeRateAPI = exchangeRateAPI;
  }

  /**
   * Calculate kimchi premium for a single cryptocurrency
   * @param symbol - The cryptocurrency symbol (e.g., 'BTC', 'ETH')
   * @returns Promise<IKimchiPremium> - Calculated kimchi premium data
   */
  async calculatePremium(symbol: string): Promise<IKimchiPremium> {
    try {
      // Fetch data concurrently for better performance
      const [binancePrice, upbitPrice, exchangeRate] = await Promise.all([
        this.binanceAPI.getPrice(symbol),
        this.upbitAPI.getPrice(symbol),
        this.exchangeRateAPI.getUsdToKrw(),
      ]);

      return this.computePremium(binancePrice, upbitPrice, exchangeRate);
    } catch (error) {
      throw this.handleServiceError(error, 'calculatePremium', symbol);
    }
  }

  /**
   * Calculate kimchi premiums for multiple cryptocurrencies
   * @param symbols - Array of cryptocurrency symbols
   * @returns Promise<IKimchiPremium[]> - Array of calculated kimchi premiums
   */
  async calculatePremiums(symbols: string[]): Promise<IKimchiPremium[]> {
    try {
      // Fetch exchange rate once for all calculations
      const exchangeRate = await this.exchangeRateAPI.getUsdToKrw();

      // Fetch all price data concurrently
      const [binancePrices, upbitPrices] = await Promise.all([
        this.binanceAPI.getPrices(symbols),
        this.upbitAPI.getPrices(symbols),
      ]);

      // Create a map for efficient lookup
      const binancePriceMap = new Map(
        binancePrices.map(price => [price.symbol, price])
      );
      const upbitPriceMap = new Map(
        upbitPrices.map(price => [price.symbol, price])
      );

      // Calculate premiums for all available pairs
      const premiums: IKimchiPremium[] = [];
      for (const symbol of symbols) {
        const binancePrice = binancePriceMap.get(symbol);
        const upbitPrice = upbitPriceMap.get(symbol);

        if (binancePrice && upbitPrice) {
          try {
            const premium = this.computePremium(binancePrice, upbitPrice, exchangeRate);
            premiums.push(premium);
          } catch (error) {
            console.warn(`Failed to calculate premium for ${symbol}:`, error);
            // Continue with other symbols
          }
        }
      }

      return premiums;
    } catch (error) {
      throw this.handleServiceError(error, 'calculatePremiums', symbols.join(','));
    }
  }

  /**
   * Get premium percentage for a cryptocurrency
   * @param symbol - The cryptocurrency symbol
   * @returns Promise<number> - Premium percentage (can be negative)
   */
  async getPremiumPercentage(symbol: string): Promise<number> {
    const premium = await this.calculatePremium(symbol);
    return premium.premium_percentage;
  }

  /**
   * Format premium display string
   * @param premium - The kimchi premium data
   * @param includeSymbol - Whether to include the symbol in the display
   * @returns string - Formatted premium display
   */
  formatPremiumDisplay(premium: IKimchiPremium, includeSymbol: boolean = true): string {
    const symbol = includeSymbol ? `${premium.symbol}: ` : '';
    const sign = premium.premium_percentage >= 0 ? '+' : '';
    const percentage = `${sign}${premium.premium_percentage.toFixed(2)}%`;

    if (Math.abs(premium.premium_percentage) < 0.01) {
      return `${symbol}No Premium`;
    }

    if (premium.premium_percentage > 0) {
      return `${symbol}${percentage} Premium`;
    } else {
      return `${symbol}${percentage} Discount`;
    }
  }

  /**
   * Determine if a premium represents a good arbitrage opportunity
   * @param premium - The kimchi premium data
   * @param threshold - Minimum percentage threshold (default: 3%)
   * @returns boolean - True if it's a good opportunity
   */
  isArbitrageOpportunity(premium: IKimchiPremium, threshold: number = 3): boolean {
    return Math.abs(premium.premium_percentage) >= threshold;
  }

  /**
   * Get premium trend analysis
   * @param currentPremium - Current premium data
   * @param previousPremium - Previous premium data
   * @returns string - Trend analysis ('increasing', 'decreasing', 'stable')
   */
  getPremiumTrend(currentPremium: IKimchiPremium, previousPremium: IKimchiPremium): string {
    const difference = currentPremium.premium_percentage - previousPremium.premium_percentage;

    if (Math.abs(difference) < 0.5) {
      return 'stable';
    }

    return difference > 0 ? 'increasing' : 'decreasing';
  }

  /**
   * Core premium computation logic
   * @private
   */
  private computePremium(
    binancePrice: IPriceData,
    upbitPrice: IPriceData,
    exchangeRate: number
  ): IKimchiPremium {
    // Validate input data
    this.validatePriceData(binancePrice, upbitPrice);

    // Convert Upbit KRW price to USD
    const upbitPriceUsd = upbitPrice.currency === 'KRW'
      ? upbitPrice.price / exchangeRate
      : upbitPrice.price;

    // Calculate premium amount and percentage
    const premiumAmount = upbitPriceUsd - binancePrice.price;
    const premiumPercentage = (premiumAmount / binancePrice.price) * 100;

    return {
      symbol: binancePrice.symbol,
      binance_price_usd: binancePrice.price,
      upbit_price_krw: upbitPrice.currency === 'KRW' ? upbitPrice.price : upbitPrice.price * exchangeRate,
      upbit_price_usd: upbitPriceUsd,
      premium_amount: premiumAmount,
      premium_percentage: premiumPercentage,
      exchange_rate: exchangeRate,
      timestamp: new Date(),
    };
  }

  /**
   * Validate price data for computation
   * @private
   */
  private validatePriceData(binancePrice: IPriceData, upbitPrice: IPriceData): void {
    if (binancePrice.symbol !== upbitPrice.symbol) {
      throw new Error(`Symbol mismatch: ${binancePrice.symbol} vs ${upbitPrice.symbol}`);
    }

    if (binancePrice.price <= 0 || upbitPrice.price <= 0) {
      throw new Error('Invalid price data: prices must be greater than 0');
    }

    if (binancePrice.currency !== 'USD') {
      throw new Error('Binance price must be in USD');
    }

    if (upbitPrice.currency !== 'KRW' && upbitPrice.currency !== 'USD') {
      throw new Error('Upbit price must be in KRW or USD');
    }
  }

  /**
   * Handle and format service errors
   * @private
   */
  private handleServiceError(error: any, method: string, params?: string): IApiError {
    const baseError: IApiError = {
      message: `KimchiPremiumService error in ${method}${params ? ` for ${params}` : ''}`,
      code: 'KIMCHI_PREMIUM_SERVICE_ERROR',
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
 * Factory function to create KimchiPremiumService with default APIs
 */
export const createKimchiPremiumService = (
  binanceAPI: ICryptoExchangeAPI,
  upbitAPI: ICryptoExchangeAPI,
  exchangeRateAPI: IExchangeRateAPI
): KimchiPremiumService => {
  return new KimchiPremiumService(binanceAPI, upbitAPI, exchangeRateAPI);
};