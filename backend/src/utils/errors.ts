export class TokenExpiredError extends Error {
  constructor(message = 'Token expired') { super(message); this.name = 'TokenExpiredError'; }
}

export class TokenNotFoundError extends Error {
  constructor(message = 'Token not found') { super(message); this.name = 'TokenNotFoundError'; }
}

export class BrokerAdapterError extends Error {
  constructor(message = 'Broker adapter error') { super(message); this.name = 'BrokerAdapterError'; }
}
