import { ICryptoExchangeAPI, IHttpClient } from '@/types/api';
import { IPriceData, IBinanceTickerResponse, IApiError } from '@/types';
import { createHttpClient } from '@/lib/api/http-client';

/**
 * Binance API Service Implementation
 * Implements ICryptoExchangeAPI interface following SOLID principles
 */
export class BinanceAPIService implements ICryptoExchangeAPI {
  private httpClient: IHttpClient;
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_BINANCE_API_URL || 'https://api.binance.com';
    this.httpClient = createHttpClient(this.baseUrl);
  }

  /**
   * Get current price for a specific symbol
   */
  async getPrice(symbol: string): Promise<IPriceData> {
    try {
      const formattedSymbol = this.formatSymbol(symbol);
      const response = await this.httpClient.get<IBinanceTickerResponse>(
        `/api/v3/ticker/price?symbol=${formattedSymbol}`
      );

      return this.transformToPriceData(response, formattedSymbol);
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
      const symbolsParam = JSON.stringify(formattedSymbols);

      const response = await this.httpClient.get<IBinanceTickerResponse[]>(
        `/api/v3/ticker/price?symbols=${encodeURIComponent(symbolsParam)}`
      );

      return response.map((ticker, index) => {
        const symbol = formattedSymbols[index];
        if (!symbol) {
          throw new Error(`Missing symbol for ticker at index ${index}`);
        }
        return this.transformToPriceData(ticker, symbol);
      });
    } catch (error) {
      throw this.handleApiError(error, 'getPrices', symbols.join(','));
    }
  }

  /**
   * Get 24-hour ticker statistics
   */
  async get24HourTicker(symbol: string): Promise<IPriceData> {
    try {
      const formattedSymbol = this.formatSymbol(symbol);
      const response = await this.httpClient.get<any>(
        `/api/v3/ticker/24hr?symbol=${formattedSymbol}`
      );

      return {
        symbol: this.normalizeSymbol(response.symbol),
        exchange: 'binance',
        price: parseFloat(response.lastPrice),
        currency: 'USD',
        volume: parseFloat(response.volume),
        timestamp: new Date(),
        change_24h: parseFloat(response.priceChangePercent),
        high_24h: parseFloat(response.highPrice),
        low_24h: parseFloat(response.lowPrice),
      };
    } catch (error) {
      throw this.handleApiError(error, 'get24HourTicker', symbol);
    }
  }

  /**
   * Get all available trading pairs
   */
  async getAvailableSymbols(): Promise<string[]> {
    try {
      const response = await this.httpClient.get<{ symbols: any[] }>('/api/v3/exchangeInfo');

      return response.symbols
        .filter(symbolInfo => symbolInfo.status === 'TRADING')
        .map(symbolInfo => this.normalizeSymbol(symbolInfo.symbol));
    } catch (error) {
      throw this.handleApiError(error, 'getAvailableSymbols');
    }
  }

  /**
   * Check API health
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.httpClient.get('/api/v3/ping');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Format symbol for Binance API (e.g., BTC -> BTCUSDT)
   */
  private formatSymbol(symbol: string): string {
    const cleanSymbol = symbol.toUpperCase().replace(/[-_]/g, '');

    // If already includes quote currency, return as is
    if (cleanSymbol.endsWith('USDT') || cleanSymbol.endsWith('BUSD') || cleanSymbol.endsWith('BTC')) {
      return cleanSymbol;
    }

    // Default to USDT pair
    return `${cleanSymbol}USDT`;
  }

  /**
   * Normalize symbol back to standard format (e.g., BTCUSDT -> BTC)
   */
  private normalizeSymbol(binanceSymbol: string): string {
    return binanceSymbol
      .replace('USDT', '')
      .replace('BUSD', '')
      .replace('BTC', '');
  }

  /**
   * Transform Binance response to IPriceData
   */
  private transformToPriceData(response: IBinanceTickerResponse, symbol: string): IPriceData {
    return {
      symbol: this.normalizeSymbol(symbol),
      exchange: 'binance',
      price: parseFloat(response.price),
      currency: 'USD',
      volume: parseFloat(response.volume || '0'),
      timestamp: new Date(),
      change_24h: parseFloat(response.priceChangePercent || '0'),
    };
  }

  /**
   * Handle and format API errors
   */
  private handleApiError(error: any, method: string, params?: string): IApiError {
    const baseError: IApiError = {
      message: `Binance API error in ${method}${params ? ` for ${params}` : ''}`,
      code: 'BINANCE_API_ERROR',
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
export const createBinanceAPI = (baseUrl?: string): ICryptoExchangeAPI => {
  return new BinanceAPIService(baseUrl);
};