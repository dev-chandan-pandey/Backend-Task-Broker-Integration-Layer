import { RawBrokerTrade, BrokerName } from '../types';

export interface BrokerAdapter {
  name: BrokerName;
  // fetchTrades should throw on HTTP errors / invalid tokens
  fetchTrades(accessToken: string, fromTs?: number, toTs?: number): Promise<RawBrokerTrade[]>;
}
