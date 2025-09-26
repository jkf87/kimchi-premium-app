import { ICryptoExchangeAPI, IExchangeRateAPI } from '@/types/api';
import { BinanceAPIService } from '@/services/binance-api.service';
import { UpbitAPIService } from '@/services/upbit-api.service';
import { ResilientExchangeRateService } from '@/services/exchange-rate-api.service';
import { KimchiPremiumService } from '@/services/kimchi-premium.service';
import { PriceDataService } from '@/services/price-data.service';
import { appConfig } from '@/config/app.config';

/**
 * Service Factory
 * Implements Factory Pattern and Dependency Injection
 * Provides singleton instances of all services
 */
class ServiceFactory {
  private static instance: ServiceFactory;

  // Service instances
  private _binanceAPI?: ICryptoExchangeAPI;
  private _upbitAPI?: ICryptoExchangeAPI;
  private _exchangeRateAPI?: IExchangeRateAPI;
  private _kimchiPremiumService?: KimchiPremiumService;
  private _priceDataService?: PriceDataService;

  private constructor() {
    // Private constructor for singleton pattern
  }

  /**
   * Get singleton instance of ServiceFactory
   */
  public static getInstance(): ServiceFactory {
    if (!ServiceFactory.instance) {
      ServiceFactory.instance = new ServiceFactory();
    }
    return ServiceFactory.instance;
  }

  /**
   * Get Binance API service instance
   */
  public getBinanceAPI(): ICryptoExchangeAPI {
    if (!this._binanceAPI) {
      this._binanceAPI = new BinanceAPIService(appConfig.binanceApiUrl);
    }
    return this._binanceAPI;
  }

  /**
   * Get Upbit API service instance
   */
  public getUpbitAPI(): ICryptoExchangeAPI {
    if (!this._upbitAPI) {
      this._upbitAPI = new UpbitAPIService(appConfig.upbitApiUrl);
    }
    return this._upbitAPI;
  }

  /**
   * Get Exchange Rate API service instance
   */
  public getExchangeRateAPI(): IExchangeRateAPI {
    if (!this._exchangeRateAPI) {
      this._exchangeRateAPI = new ResilientExchangeRateService(
        appConfig.exchangeRateApiUrl,
        appConfig.exchangeRateApiKey
      );
    }
    return this._exchangeRateAPI;
  }

  /**
   * Get Kimchi Premium service instance
   */
  public getKimchiPremiumService(): KimchiPremiumService {
    if (!this._kimchiPremiumService) {
      this._kimchiPremiumService = new KimchiPremiumService(
        this.getBinanceAPI(),
        this.getUpbitAPI(),
        this.getExchangeRateAPI()
      );
    }
    return this._kimchiPremiumService;
  }

  /**
   * Get Price Data service instance
   */
  public getPriceDataService(): PriceDataService {
    if (!this._priceDataService) {
      this._priceDataService = new PriceDataService(
        this.getBinanceAPI(),
        this.getUpbitAPI(),
        this.getExchangeRateAPI(),
        this.getKimchiPremiumService()
      );
    }
    return this._priceDataService;
  }

  /**
   * Reset all services (useful for testing)
   */
  public resetServices(): void {
    delete this._binanceAPI;
    delete this._upbitAPI;
    delete this._exchangeRateAPI;
    delete this._kimchiPremiumService;
    delete this._priceDataService;
  }

  /**
   * Check health of all services
   */
  public async checkServicesHealth(): Promise<{
    binance: boolean;
    upbit: boolean;
    exchangeRate: boolean;
    overall: boolean;
  }> {
    try {
      const [binanceHealthy, upbitHealthy, exchangeRateHealthy] = await Promise.all([
        this.getBinanceAPI().isHealthy(),
        this.getUpbitAPI().isHealthy(),
        this.getExchangeRateAPI().isHealthy(),
      ]);

      return {
        binance: binanceHealthy,
        upbit: upbitHealthy,
        exchangeRate: exchangeRateHealthy,
        overall: binanceHealthy && upbitHealthy && exchangeRateHealthy,
      };
    } catch (error) {
      console.error('Health check failed:', error);
      return {
        binance: false,
        upbit: false,
        exchangeRate: false,
        overall: false,
      };
    }
  }
}

// Export singleton instance
export const serviceFactory = ServiceFactory.getInstance();

// Convenience exports for easier imports
export const binanceAPI = () => serviceFactory.getBinanceAPI();
export const upbitAPI = () => serviceFactory.getUpbitAPI();
export const exchangeRateAPI = () => serviceFactory.getExchangeRateAPI();
export const kimchiPremiumService = () => serviceFactory.getKimchiPremiumService();
export const priceDataService = () => serviceFactory.getPriceDataService();