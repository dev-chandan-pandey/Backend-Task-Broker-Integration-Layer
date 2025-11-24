import { RawBrokerTrade, Trade } from '../types';

// Normalizer converts broker's raw trades to our canonical Trade shape.
// Each adapter may require special normalization logic; this file demonstrates
// a Zerodha normalizer and a fallback generic normalizer.

export function normalizeZerodhaTrade(raw: RawBrokerTrade, userId: string): Trade {
  const timestamp = Date.parse(raw.exchange_timestamp);
  return {
    id: raw.tradeID ?? `zerodha_${raw.order_id}_${raw.tradingsymbol}_${timestamp}`,
    userId,
    broker: 'zerodha',
    symbol: String(raw.tradingsymbol || raw.symbol || raw.instrument || ''),
    side: String(raw.transaction_type || raw.side || 'BUY').toUpperCase() === 'SELL' ? 'SELL' : 'BUY',
    quantity: Number(raw.qty ?? raw.quantity ?? 0),
    price: Number(raw.avg_price ?? raw.price ?? 0),
    timestamp: Number(!Number.isNaN(timestamp) ? timestamp : Date.now()),
    orderId: raw.order_id,
    instrument: raw.instrument_token || raw.instrument,
    raw
  };
}

// Export a generic normalizer that picks based on broker name
export function normalizeTradesForBroker(rawTrades: RawBrokerTrade[], brokerName: string, userId: string): Trade[] {
  if (brokerName === 'zerodha') {
    return rawTrades.map(raw => normalizeZerodhaTrade(raw, userId));
  }

  // For unknown brokers, attempt a best-effort normalization:
  return rawTrades.map(raw => ({
    id: String(raw.id ?? raw.tradeID ?? `generated_${Math.random().toString(36).slice(2, 9)}`),
    userId,
    broker: (brokerName as any),
    symbol: String(raw.symbol ?? raw.ticker ?? raw.tradingsymbol ?? ''),
    side: (String(raw.side ?? raw.transaction_type ?? 'BUY').toUpperCase() === 'SELL') ? 'SELL' : 'BUY',
    quantity: Number(raw.qty ?? raw.quantity ?? 0),
    price: Number(raw.price ?? raw.avg_price ?? 0),
    timestamp: Number(Date.parse(raw.timestamp ?? raw.exchange_timestamp ?? '') || Date.now()),
    orderId: raw.order_id ?? raw.orderId,
    instrument: raw.instrument,
    raw
  }));
}
