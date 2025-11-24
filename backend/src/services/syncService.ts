import { BrokerName, RawBrokerTrade, Trade } from '../types';
import { ZerodhaAdapter } from '../adapters/zerodhaAdapter';
import { tokenService } from './tokenService';
import { normalizeTradesForBroker } from '../normalizer/tradeNormalizer';
import { TokenExpiredError, TokenNotFoundError, BrokerAdapterError } from '../utils/errors';

// A registry of adapters so new ones can be plugged in easily
const adapterRegistry: Record<string, any> = {
  zerodha: new ZerodhaAdapter()
};

/**
 * Main sync function:
 * 1. Fetch token for user+broker
 * 2. If expired, attempt refresh
 * 3. Use adapter to fetch trades
 * 4. Normalize trades and return
 */
export async function syncTrades(userId: string, brokerName: BrokerName, opts?: { fromTs?: number; toTs?: number }): Promise<Trade[]> {
  // 1. Get token
  let token;
  try {
    token = tokenService.getToken(userId, brokerName);
  } catch (err) {
    // Wrap and rethrow for caller
    throw new TokenNotFoundError(`Token missing for ${userId} + ${brokerName}`);
  }

  // 2. Refresh if expired
  if (token.expiresAt <= Date.now()) {
    try {
      token = await tokenService.refreshToken(userId, brokerName);
    } catch (err) {
      throw new TokenExpiredError(`Token expired and refresh failed for ${userId} + ${brokerName}`);
    }
  }

  // 3. Find adapter
  const adapter = adapterRegistry[brokerName];
  if (!adapter) throw new BrokerAdapterError(`No adapter registered for ${brokerName}`);

  // 4. Fetch trades from broker (adapter should throw on HTTP errors)
  let rawTrades: RawBrokerTrade[] = [];
  try {
    rawTrades = await adapter.fetchTrades(token.accessToken, opts?.fromTs, opts?.toTs);
  } catch (err: any) {
    // If adapter returns 401 or similar, rethrow as token problem
    if (err && (err.code === 401 || /401|Unauthorized/i.test(String(err.message)))) {
      throw new TokenExpiredError('Adapter rejected token - unauthorized');
    }
    throw new BrokerAdapterError(`Adapter fetch failed: ${err?.message ?? String(err)}`);
  }

  if (!rawTrades || rawTrades.length === 0) {
    return [];
  }

  // 5. Normalize trades
  const normalized = normalizeTradesForBroker(rawTrades, brokerName, userId);
  return normalized;
}
