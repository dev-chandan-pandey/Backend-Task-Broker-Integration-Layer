// Shared types used across the module

export type BrokerName = 'zerodha';

export interface TokenRecord {
  userId: string;
  broker: BrokerName;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch ms
}

export interface RawBrokerTrade {
  // This is intentionally flexible — adapters will return broker-specific fields
  [key: string]: any;
}

export interface Trade {
  // Normalized trade object used by Journalyst
  id: string;                // unique id from broker or generated
  userId: string;
  broker: BrokerName;
  symbol: string;            // e.g., "AAPL"
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;             // executed price
  timestamp: number;         // epoch ms of trade execution
  orderId?: string;
  instrument?: string;      // optional instrument code
  raw?: RawBrokerTrade;     // original raw for debugging/audit
}
