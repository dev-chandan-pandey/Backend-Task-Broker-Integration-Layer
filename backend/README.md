

---

# README.md (short)

````md
# Broker Integration Layer (One-Way Sync) - TypeScript

This repository implements an adapter-based broker sync layer in TypeScript. It demonstrates:

- A reusable adapter interface and one adapter (Zerodha-like) that simulates fetching trades.
- Trade normalization into a canonical `Trade` object.
- In-memory per-user token store with expiry + refresh (simulated).
- Main entry `syncTrades(userId, brokerName)` that handles token retrieval/refresh, fetching, normalization, and error handling.
- Clean architecture: adapters / normalizer / services / utils.

## Files
- `src/adapters/zerodhaAdapter.ts` - simulated adapter.
- `src/normalizer/tradeNormalizer.ts` - normalization logic.
- `src/services/tokenService.ts` - in-memory token store and refresh.
- `src/services/syncService.ts` - main `syncTrades()` implementation.
- `src/index.ts` - demo runner + exported API.
- `src/__tests__/sync.test.ts` - basic tests.

## How to run locally

1. Install:
```bash
npm install
````

2. Run demo:

```bash
npm run start
# This executes src/index.ts (using ts-node) and prints normalized trades from the simulated adapter.
```

3. Run tests (configure Jest + ts-jest or run the test file with ts-node):

```bash
npm run test
```

(If you need I can add `jest.config.js` and a full test setup.)

## How to adapt to real broker APIs

* Replace the simulated logic in `src/adapters/zerodhaAdapter.ts` with real HTTP calls (axios/fetch) to the broker's endpoints.
* Use `process.env.ZERODHA_API_KEY` and `process.env.ZERODHA_API_SECRET` or a secrets manager for private keys.
* Implement proper error handling for rate limits, retries, and network failures.
* Persist tokens in a DB or secure KV store instead of the in-memory store.

## Extending to other brokers

1. Create a new adapter implementing the `BrokerAdapter` interface (eg `adapters/alpacaAdapter.ts`).
2. Implement normalization in `src/normalizer/tradeNormalizer.ts` or a broker-specific normalizer.
3. Register the new adapter in `syncService` adapter registry.

## API

```ts
// main function
async function syncTrades(userId: string, brokerName: 'zerodha'): Promise<Trade[]>
```

## Notes

* This is a demonstration. For production:

  * Use persistent DB for tokens and trades.
  * Add logging, metrics, retries, backoff, and monitoring.
  * Secure secrets and tokens with a vault or secrets manager.
  * Implement pagination when fetching large numbers of trades.

```

---

## Example output (when running `npm run start`)
```

Seeding token and calling syncTrades...
Normalized trades: [
{
id: 'Z12345',
userId: 'user-123',
broker: 'zerodha',
symbol: 'INFY',
side: 'BUY',
quantity: 10,
price: 1650.5,
timestamp: 1760961000000,
orderId: 'O-1001',
instrument: '256265',
raw: { tradeID: 'Z12345', ... }
},
{ ... }
]

```

---

## Next steps I can do for you (pick any)
- Add real HTTP adapter code for Zerodha (I will sketch kiteconnect usage).
- Add a persistent token database example (Postgres + Prisma or Mongo + Mongoose).
- Add pagination, incremental sync (since-last-sync), and deduplication logic.
- Add CI (GitHub Actions) and a `Makefile`.
- Push this to a GitHub repo and open a PR with CI setup.

---

If you want, I can now:
1. Paste a ready-to-run `jest.config.js` and update `package.json` devDeps to include the correct versions, and make tests runnable immediately; **or**
2. Replace the simulated adapter with a real Zerodha adapter skeleton that shows how to wire in real API keys & HTTP calls (I'll not include private keys).  

Tell me which next step you want and I’ll implement it right away.
```
