import { tokenService } from './services/tokenService';
import { syncTrades } from './services/syncService';

async function demo() {
  const userId = 'user-123';

  // Seed a token for the demo user (expires in 5 minutes)
  tokenService.seedToken(userId, 'zerodha');

  console.log('Seeding token and calling syncTrades...');
  try {
    const trades = await syncTrades(userId, 'zerodha');
    console.log('Normalized trades:', trades);
  } catch (err) {
    console.error('Sync failed:', err);
  }
}

// Direct run with ts-node
if (require.main === module) {
  demo().then(() => process.exit(0)).catch(() => process.exit(1));
}

// Expose API for tests or external import
export { syncTrades, tokenService };
