import { RawBrokerTrade, BrokerName } from '../types';
import { BrokerAdapter } from './types';

// This adapter simulates a Zerodha-like broker API response.
// In reality you would use axios/fetch to call the broker's HTTP endpoints
// and pass API keys stored in environment variables or vaults.

const SIMULATED_RESPONSE: RawBrokerTrade[] = [
  // Note: Use very different field names intentionally to demonstrate normalization
  {
    tradeID: 'Z12345',
    tradingsymbol: 'INFY',
    qty: 10,
    avg_price: 1650.5,
    exchange_timestamp: '2025-11-20T10:30:00Z',
    transaction_type: 'BUY',
    order_id: 'O-1001',
    instrument_token: '256265'
  },
  {
    tradeID: 'Z12346',
    tradingsymbol: 'TCS',
    qty: 2,
    avg_price: 3400,
    exchange_timestamp: '2025-11-20T11:00:00Z',
    transaction_type: 'SELL',
    order_id: 'O-1002',
    instrument_token: '256276'
  }
];

export class ZerodhaAdapter implements BrokerAdapter {
  readonly name: BrokerName = 'zerodha';

  // Simulate fetch trades using an access token
  async fetchTrades(accessToken: string, fromTs?: number, toTs?: number): Promise<RawBrokerTrade[]> {
    // Simulate token validation
    if (!accessToken || accessToken.startsWith('invalid')) {
      const err: any = new Error('401 Unauthorized - invalid token');
      err.code = 401;
      throw err;
    }

    // In a real adapter we'd use `fetch` or `axios`:
    // e.g. GET https://api.kite.trade/user/trades?from=... with header Authorization: accessToken
    await new Promise((r) => setTimeout(r, 200)); // simulate latency

    // Optionally filter by timestamps
    if (fromTs || toTs) {
      const from = fromTs ?? 0;
      const to = toTs ?? Date.now();
      return SIMULATED_RESPONSE.filter(rt => {
        const t = new Date(rt.exchange_timestamp).getTime();
        return t >= from && t <= to;
      });
    }

    return SIMULATED_RESPONSE;
  }
}
