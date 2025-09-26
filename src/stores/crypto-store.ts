import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type {
  ICryptoCurrency,
  IPriceData,
  IKimchiPremium,
  IExchangeRate,
  IApiError
} from '@/types';

interface CryptoStore {
  // State
  selectedCurrencies: string[];
  priceData: Map<string, IPriceData>;
  kimchiPremiums: Map<string, IKimchiPremium>;
  exchangeRate: IExchangeRate | null;
  isLoading: boolean;
  error: IApiError | null;
  lastUpdated: Date | null;

  // Actions
  setSelectedCurrencies: (currencies: string[]) => void;
  updatePriceData: (symbol: string, data: IPriceData) => void;
  updateKimchiPremium: (symbol: string, premium: IKimchiPremium) => void;
  setExchangeRate: (rate: IExchangeRate) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: IApiError | null) => void;
  resetStore: () => void;
}

const initialState = {
  selectedCurrencies: ['BTC', 'ETH', 'XRP', 'SOL'],
  priceData: new Map<string, IPriceData>(),
  kimchiPremiums: new Map<string, IKimchiPremium>(),
  exchangeRate: null,
  isLoading: false,
  error: null,
  lastUpdated: null,
};

export const useCryptoStore = create<CryptoStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        setSelectedCurrencies: (currencies: string[]) =>
          set(
            { selectedCurrencies: currencies },
            false,
            'setSelectedCurrencies'
          ),

        updatePriceData: (symbol: string, data: IPriceData) =>
          set(
            (state) => {
              const newPriceData = new Map(state.priceData);
              newPriceData.set(symbol, data);
              return {
                priceData: newPriceData,
                lastUpdated: new Date(),
              };
            },
            false,
            'updatePriceData'
          ),

        updateKimchiPremium: (symbol: string, premium: IKimchiPremium) =>
          set(
            (state) => {
              const newKimchiPremiums = new Map(state.kimchiPremiums);
              newKimchiPremiums.set(symbol, premium);
              return {
                kimchiPremiums: newKimchiPremiums,
                lastUpdated: new Date(),
              };
            },
            false,
            'updateKimchiPremium'
          ),

        setExchangeRate: (rate: IExchangeRate) =>
          set(
            { exchangeRate: rate, lastUpdated: new Date() },
            false,
            'setExchangeRate'
          ),

        setLoading: (loading: boolean) =>
          set({ isLoading: loading }, false, 'setLoading'),

        setError: (error: IApiError | null) =>
          set({ error }, false, 'setError'),

        resetStore: () =>
          set({ ...initialState }, false, 'resetStore'),
      }),
      {
        name: 'crypto-store',
        storage: {
          getItem: (name) => {
            const str = localStorage.getItem(name);
            if (!str) return null;
            const data = JSON.parse(str);

            // Convert Maps back from arrays
            if (data.state.priceData) {
              data.state.priceData = new Map(data.state.priceData);
            }
            if (data.state.kimchiPremiums) {
              data.state.kimchiPremiums = new Map(data.state.kimchiPremiums);
            }

            return data;
          },
          setItem: (name, value) => {
            const data = { ...value };

            // Convert Maps to arrays for storage
            if (data.state.priceData instanceof Map) {
              data.state.priceData = Array.from(data.state.priceData.entries());
            }
            if (data.state.kimchiPremiums instanceof Map) {
              data.state.kimchiPremiums = Array.from(data.state.kimchiPremiums.entries());
            }

            localStorage.setItem(name, JSON.stringify(data));
          },
          removeItem: (name) => localStorage.removeItem(name),
        },
        partialize: (state) => ({
          selectedCurrencies: state.selectedCurrencies,
          priceData: state.priceData,
          kimchiPremiums: state.kimchiPremiums,
          exchangeRate: state.exchangeRate,
          lastUpdated: state.lastUpdated,
        }),
      }
    ),
    {
      name: 'crypto-store',
    }
  )
);

// Selectors for optimized component updates
export const selectSelectedCurrencies = (state: CryptoStore) => state.selectedCurrencies;
export const selectPriceData = (state: CryptoStore) => state.priceData;
export const selectKimchiPremiums = (state: CryptoStore) => state.kimchiPremiums;
export const selectExchangeRate = (state: CryptoStore) => state.exchangeRate;
export const selectIsLoading = (state: CryptoStore) => state.isLoading;
export const selectError = (state: CryptoStore) => state.error;
export const selectLastUpdated = (state: CryptoStore) => state.lastUpdated;

// Computed selectors
export const selectPriceDataForSymbol = (symbol: string) =>
  (state: CryptoStore) => state.priceData.get(symbol);

export const selectKimchiPremiumForSymbol = (symbol: string) =>
  (state: CryptoStore) => state.kimchiPremiums.get(symbol);

export const selectSelectedPriceData = (state: CryptoStore) =>
  state.selectedCurrencies
    .map(symbol => state.priceData.get(symbol))
    .filter(Boolean);

export const selectSelectedKimchiPremiums = (state: CryptoStore) =>
  state.selectedCurrencies
    .map(symbol => state.kimchiPremiums.get(symbol))
    .filter(Boolean);