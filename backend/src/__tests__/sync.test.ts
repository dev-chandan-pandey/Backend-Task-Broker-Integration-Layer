import { tokenService } from '../services/tokenService';
import { syncTrades } from '../services/syncService';
import { TokenExpiredError } from '../utils/errors';

describe('Broker sync', () => {
  const userId = 'test-user';

  beforeEach(() => {
    // clear tokens map by re-seeding in tokenService if needed. Our in-memory store is module-scoped.
    // Seed a token valid by default
    tokenService.seedToken(userId, 'zerodha', { expiresAt: Date.now() + 1000 * 60 * 60 });
  });

  test('syncTrades returns normalized trades', async () => {
    const trades = await syncTrades(userId, 'zerodha');
    expect(Array.isArray(trades)).toBe(true);
    expect(trades.length).toBeGreaterThan(0);
    const t = trades[0];
    expect(t).toHaveProperty('symbol');
    expect(t).toHaveProperty('price');
    expect(t).toHaveProperty('quantity');
    expect(t.userId).toBe(userId);
  });

  test('expired token triggers refresh automatically', async () => {
    // seed expired token
    tokenService.seedToken(userId, 'zerodha', { expiresAt: Date.now() - 1000 });
    const trades = await syncTrades(userId, 'zerodha');
    expect(trades.length).toBeGreaterThan(0);
  });

  test('invalid token causes TokenExpiredError', async () => {
    // seed invalid token without refresh token to simulate refresh failure
    tokenService.seedToken(userId, 'zerodha', { accessToken: 'invalid-xxx', refreshToken: undefined, expiresAt: Date.now() - 1000 });
    await expect(syncTrades(userId, 'zerodha')).rejects.toThrow(TokenExpiredError);
  });
});
