import { TokenRecord } from '../types';
import { TokenExpiredError, TokenNotFoundError } from '../utils/errors';

// In-memory token store. In production, use a DB, KV store, or secrets manager.
const tokenStore = new Map<string, TokenRecord>();

function keyFor(userId: string, broker: string) {
  return `${userId}::${broker}`;
}

export const tokenService = {
  // Save or update token
  setToken(record: TokenRecord) {
    tokenStore.set(keyFor(record.userId, record.broker), record);
  },

  getToken(userId: string, broker: string): TokenRecord {
    const k = keyFor(userId, broker);
    const rec = tokenStore.get(k);
    if (!rec) throw new TokenNotFoundError(`No token for user ${userId} and broker ${broker}`);
    return rec;
  },

  hasValidToken(userId: string, broker: string): boolean {
    try {
      const rec = tokenService.getToken(userId, broker);
      return rec.expiresAt > Date.now();
    } catch (e) {
      return false;
    }
  },

  // Attempt to refresh token (simulated).
  // In real life, use the broker's refresh endpoint.
  async refreshToken(userId: string, broker: string): Promise<TokenRecord> {
    const rec = tokenService.getToken(userId, broker);
    // Simulate refresh failure if refreshToken missing
    if (!rec.refreshToken) throw new TokenNotFoundError('Refresh token missing');

    // Simulate async refresh call and extend expiry
    await new Promise(r => setTimeout(r, 150));
    const newRec: TokenRecord = {
      ...rec,
      accessToken: `${rec.accessToken.split('-')[0]}-refreshed-${Date.now()}`,
      expiresAt: Date.now() + 1000 * 60 * 60 // 1 hour
    };
    tokenService.setToken(newRec);
    return newRec;
  },

  // Utility to seed tokens for tests/demo
  seedToken(userId: string, broker: string, opts?: Partial<TokenRecord>) {
    const rec: TokenRecord = {
      userId,
      broker: broker as any,
      accessToken: opts?.accessToken ?? `token-${Math.random().toString(36).slice(2,8)}`,
      refreshToken: opts?.refreshToken ?? `ref-${Math.random().toString(36).slice(2,8)}`,
      expiresAt: opts?.expiresAt ?? (Date.now() + 1000 * 60 * 5) // 5 min
    };
    tokenService.setToken(rec);
    return rec;
  }
};
