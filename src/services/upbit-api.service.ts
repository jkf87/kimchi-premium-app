import { ICryptoExchangeAPI, IHttpClient } from '@/types/api';
import { IPriceData, IUpbitTickerResponse, IApiError } from '@/types';
import { createHttpClient } from '@/lib/api/http-client';

/**
 * Upbit API Service Implementation
 * Implements ICryptoExchangeAPI interface following SOLID principles
 */
export class UpbitAPIService implements ICryptoExchangeAPI {
  private httpClient: IHttpClient;
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_UPBIT_API_URL || 'https://api.upbit.com';
    this.httpClient = createHttpClient(this.baseUrl);
  }

  /**
   * Get current price for a specific symbol
   */
  async getPrice(symbol: string): Promise<IPriceData> {
    try {
      const formattedSymbol = this.formatSymbol(symbol);
      const response = await this.httpClient.get<IUpbitTickerResponse[]>(
        `/v1/ticker?markets=${formattedSymbol}`
      );

      if (!response || response.length === 0) {
        throw new Error(`No data found for symbol: ${symbol}`);
      }

      const firstResponse = response[0];
      if (!firstResponse) {
        throw new Error(`Invalid response data for symbol: ${symbol}`);
      }

      return this.transformToPriceData(firstResponse);
    } catch (error) {
      throw this.handleApiError(error, 'getPrice', symbol);
    }
  }

  /**
   * Get prices for multiple symbols
   */
  async getPrices(symbols: string[]): Promise<IPriceData[]> {
    try {
      const formattedSymbols = symbols.map(symbol => this.formatSymbol(symbol));
      const marketsParam = formattedSymbols.join(',');

      const response = await this.httpClient.get<IUpbitTickerResponse[]>(
        `/v1/ticker?markets=${marketsParam}`
      );

      return response.map(ticker => this.transformToPriceData(ticker));
    } catch (error) {
      throw this.handleApiError(error, 'getPrices', symbols.join(','));
    }
  }

  /**
   * Get 24-hour ticker statistics (same as getPrice for Upbit)
   */
  async get24HourTicker(symbol: string): Promise<IPriceData> {
    return this.getPrice(symbol);
  }

  /**
   * Get all available trading pairs
   */
  async getAvailableSymbols(): Promise<string[]> {
    try {
      const response = await this.httpClient.get<{ market: string; korean_name: string; english_name: string }[]>(
        '/v1/market/all?isDetails=false'
      );

      return response
        .filter(market => market.market.startsWith('KRW-'))
        .map(market => this.normalizeSymbol(market.market));
    } catch (error) {
      throw this.handleApiError(error, 'getAvailableSymbols');
    }
  }

  /**
   * Check API health
   */
  async isHealthy(): Promise<boolean> {
    try {
      // Upbit doesn't have a dedicated ping endpoint, so we'll try to fetch market data
      await this.httpClient.get('/v1/market/all?isDetails=false');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Format symbol for Upbit API (e.g., BTC -> KRW-BTC)
   */
  private formatSymbol(symbol: string): string {
    const cleanSymbol = symbol.toUpperCase().replace(/[-_]/g, '');

    // If already includes market prefix, return as is
    if (cleanSymbol.startsWith('KRW-') || cleanSymbol.startsWith('BTC-') || cleanSymbol.startsWith('USDT-')) {
      return cleanSymbol;
    }

    // Default to KRW market
    return `KRW-${cleanSymbol}`;
  }

  /**
   * Normalize symbol back to standard format (e.g., KRW-BTC -> BTC)
   */
  private normalizeSymbol(upbitSymbol: string): string {
    return upbitSymbol.replace(/^(KRW|BTC|USDT)-/, '');
  }

  /**
   * Transform Upbit response to IPriceData
   */
  private transformToPriceData(response: IUpbitTickerResponse): IPriceData {
    const symbol = this.normalizeSymbol(response.market);
    const isKrwMarket = response.market.startsWith('KRW-');

    return {
      symbol,
      exchange: 'upbit',
      price: response.trade_price,
      currency: isKrwMarket ? 'KRW' : 'BTC',
      volume: response.acc_trade_volume_24h,
      timestamp: new Date(response.timestamp),
      change_24h: response.change_rate * 100, // Convert to percentage
      high_24h: response.high_price,
      low_24h: response.low_price,
    };
  }

  /**
   * Handle and format API errors
   */
  private handleApiError(error: any, method: string, params?: string): IApiError {
    const baseError: IApiError = {
      message: `Upbit API error in ${method}${params ? ` for ${params}` : ''}`,
      code: 'UPBIT_API_ERROR',
      timestamp: new Date(),
      endpoint: `${this.baseUrl}/${method}`,
    };

    if (error.code) {
      baseError.code = error.code;
    }

    if (error.message) {
      baseError.message = `${baseError.message}: ${error.message}`;
    }

    return baseError;
  }
}

// Factory function for easy instantiation
export const createUpbitAPI = (baseUrl?: string): ICryptoExchangeAPI => {
  return new UpbitAPIService(baseUrl);
};