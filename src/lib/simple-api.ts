// Simple API calls for testing
export const simpleAPI = {
  async getBinancePrice(symbol: string) {
    const response = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}USDT`);
    const data = await response.json();
    return {
      symbol,
      price: parseFloat(data.price),
      volume: 1000000, // Mock volume
      change_24h: 2.5, // Mock change
      timestamp: new Date(),
    };
  },

  async getUpbitPrice(symbol: string) {
    const response = await fetch(`https://api.upbit.com/v1/ticker?markets=KRW-${symbol}`);
    const data = await response.json();
    return {
      symbol,
      price: data[0].trade_price,
      volume: data[0].acc_trade_volume_24h || 1000,
      change_24h: (data[0].signed_change_rate * 100) || 1.2,
      timestamp: new Date(),
    };
  },

  async getExchangeRate() {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/USD`);
    const data = await response.json();
    return {
      base: 'USD',
      usd_to_krw: data.rates.KRW,
      timestamp: new Date(),
      rates: data.rates,
    };
  }
};