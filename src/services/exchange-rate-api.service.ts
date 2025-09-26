import { IExchangeRateAPI, IHttpClient } from '@/types/api';
import { IExchangeRateResponse, IApiError } from '@/types';
import { createHttpClient } from '@/lib/api/http-client';

/**
 * Exchange Rate API Service Implementation
 * Implements IExchangeRateAPI interface following SOLID principles
 */
export class ExchangeRateAPIService implements IExchangeRateAPI {
  private httpClient: IHttpClient;
  private baseUrl: string;
  private apiKey?: string;

  constructor(baseUrl?: string, apiKey?: string) {
    this.baseUrl = baseUrl || process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_URL || 'https://api.exchangerate-api.com/v4/latest';

    if (apiKey) {
      this.apiKey = apiKey;
    } else if (process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY) {
      this.apiKey = process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY;
    }

    this.httpClient = createHttpClient(this.baseUrl, this.apiKey);
  }

  /**
   * Get current USD to KRW exchange rate
   */
  async getUsdToKrw(): Promise<number> {
    try {
      const rates = await this.getRates('USD', ['KRW']);
      const krwRate = rates.KRW;
      if (typeof krwRate !== 'number') {
        throw new Error('KRW rate not found or invalid');
      }
      return krwRate;
    } catch (error) {
      throw this.handleApiError(error, 'getUsdToKrw');
    }
  }

  /**
   * Get exchange rates for multiple currencies
   */
  async getRates(base: string = 'USD', currencies?: string[]): Promise<Record<string, number>> {
    try {
      const endpoint = this.buildEndpoint(base);
      const response = await this.httpClient.get<IExchangeRateResponse>(endpoint);

      // If specific currencies requested, filter the response
      if (currencies && currencies.length > 0) {
        const filteredRates: Record<string, number> = {};
        currencies.forEach(currency => {
          if (response.rates[currency]) {
            filteredRates[currency] = response.rates[currency];
          }
        });
        return filteredRates;
      }

      return response.rates;
    } catch (error) {
      throw this.handleApiError(error, 'getRates', `${base} -> ${currencies?.join(',')}`);
    }
  }

  /**
   * Check API health
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.getRates('USD', ['KRW']);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Build API endpoint based on service provider
   */
  private buildEndpoint(base: string): string {
    if (this.baseUrl.includes('exchangerate-api.com')) {
      return `/latest/${base}`;
    } else if (this.baseUrl.includes('fixer.io')) {
      return `/latest?base=${base}${this.apiKey ? `&access_key=${this.apiKey}` : ''}`;
    } else {
      // Default format
      return `/latest?base=${base}`;
    }
  }

  /**
   * Handle and format API errors
   */
  private handleApiError(error: any, method: string, params?: string): IApiError {
    const baseError: IApiError = {
      message: `Exchange Rate API error in ${method}${params ? ` for ${params}` : ''}`,
      code: 'EXCHANGE_RATE_API_ERROR',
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

/**
 * Alternative Exchange Rate Service using a free API
 * Fallback service if the primary service fails
 */
export class FallbackExchangeRateService implements IExchangeRateAPI {
  private httpClient: IHttpClient;

  constructor() {
    // Using a free exchange rate API as fallback
    this.httpClient = createHttpClient('https://open.er-api.com/v6');
  }

  async getUsdToKrw(): Promise<number> {
    try {
      const response = await this.httpClient.get<{ rates: Record<string, number> }>('/latest/USD');
      return response.rates.KRW || 1300; // Fallback to approximate rate
    } catch {
      // Last resort: return approximate USD/KRW rate
      return 1300;
    }
  }

  async getRates(base: string = 'USD', currencies?: string[]): Promise<Record<string, number>> {
    try {
      const response = await this.httpClient.get<{ rates: Record<string, number> }>(`/latest/${base}`);

      if (currencies && currencies.length > 0) {
        const filteredRates: Record<string, number> = {};
        currencies.forEach(currency => {
          if (response.rates[currency]) {
            filteredRates[currency] = response.rates[currency];
          }
        });
        return filteredRates;
      }

      return response.rates;
    } catch {
      // Fallback rates
      return {
        KRW: 1300,
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110,
      };
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.getUsdToKrw();
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Resilient Exchange Rate Service with fallback
 * Uses primary service with automatic fallback
 */
export class ResilientExchangeRateService implements IExchangeRateAPI {
  private primaryService: IExchangeRateAPI;
  private fallbackService: IExchangeRateAPI;

  constructor(baseUrl?: string, apiKey?: string) {
    this.primaryService = new ExchangeRateAPIService(baseUrl, apiKey);
    this.fallbackService = new FallbackExchangeRateService();
  }

  async getUsdToKrw(): Promise<number> {
    try {
      return await this.primaryService.getUsdToKrw();
    } catch (error) {
      console.warn('Primary exchange rate service failed, using fallback:', error);
      return await this.fallbackService.getUsdToKrw();
    }
  }

  async getRates(base?: string, currencies?: string[]): Promise<Record<string, number>> {
    try {
      return await this.primaryService.getRates(base, currencies);
    } catch (error) {
      console.warn('Primary exchange rate service failed, using fallback:', error);
      return await this.fallbackService.getRates(base, currencies);
    }
  }

  async isHealthy(): Promise<boolean> {
    const primaryHealthy = await this.primaryService.isHealthy();
    if (primaryHealthy) return true;

    return await this.fallbackService.isHealthy();
  }
}

// Factory function for easy instantiation
export const createExchangeRateAPI = (baseUrl?: string, apiKey?: string): IExchangeRateAPI => {
  return new ResilientExchangeRateService(baseUrl, apiKey);
};