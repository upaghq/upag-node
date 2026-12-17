import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Upag } from '../src';

interface Sent {
  method?: string;
  path: string;
  headers: Record<string, any>;
  data: any;
}

const originalAdapter = axios.defaults.adapter;
const BASE = 'https://api.upag.io/v1';
let sent: Sent[];
let reply: { status: number; data: unknown };

beforeEach(() => {
  sent = [];
  reply = { status: 200, data: {} };
  axios.defaults.adapter = async (config: AxiosRequestConfig): Promise<AxiosResponse> => {
    sent.push({
      method: config.method,
      path: `${config.baseURL}${config.url}`.replace(BASE, ''),
      headers: config.headers as Record<string, any>,
      data: config.data ? JSON.parse(config.data) : undefined,
    });
    return { data: reply.data, status: reply.status, statusText: '', headers: {}, config } as AxiosResponse;
  };
});

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

const upag = () => new Upag('sk_live_x');
const last = () => sent[sent.length - 1];

describe('balance, statement and receivables', () => {
  it('reads the account balance', async () => {
    reply.data = { available: 100, blocked: 0, upcoming: 50 };
    const balance = await upag().balance.retrieve();
    expect(last()).toMatchObject({ method: 'get', path: '/balance' });
    expect(balance.upcoming).toBe(50);
  });

  it('lists the statement with the source types joined by commas', async () => {
    await upag().transactions.list({ type: 'debit', sourceType: ['refund', 'bill_payment'], limit: 50 });
    expect(last().method).toBe('get');
    expect(last().path).toBe('/transactions?type=debit&limit=50&sourceType=refund%2Cbill_payment');
  });

  it('passes a single source type through', async () => {
    await upag().transactions.list({ sourceType: 'charge' });
    expect(last().path).toBe('/transactions?sourceType=charge');
  });

  it('lists the statement with no params', async () => {
    await upag().transactions.list();
    expect(last().path).toBe('/transactions');
  });

  it('retrieves a statement entry', async () => {
    await upag().transactions.retrieve('t1');
    expect(last()).toMatchObject({ method: 'get', path: '/transactions/t1' });
  });

  it('reads the receivables schedule', async () => {
    await upag().receivables.schedule({ startDate: '2026-11-14', endDate: '2026-11-16' });
    expect(last()).toMatchObject({
      method: 'get',
      path: '/receivables/schedule?startDate=2026-11-14&endDate=2026-11-16',
    });
  });

  it('simulates a charge', async () => {
    await upag().simulate.charge({ amount: 10000 });
    expect(last()).toMatchObject({ method: 'post', path: '/simulate/charge', data: { amount: 10000 } });
  });
});

describe('disputes', () => {
  it('lists disputes of a charge', async () => {
    await upag().disputes.list({ charge: 'ch1', status: 'needs_response' });
    expect(last()).toMatchObject({ method: 'get', path: '/disputes?charge=ch1&status=needs_response' });
  });

  it('retrieves a dispute', async () => {
    await upag().disputes.retrieve('d1');
    expect(last()).toMatchObject({ method: 'get', path: '/disputes/d1' });
  });
});

describe('bills and bill payments', () => {
  it('looks up, creates, lists, retrieves and cancels bills', async () => {
    const client = upag();
    await client.bills.lookup({ barcode: '3419' });
    await client.bills.create({ barcode: '3419', description: 'Aluguel' });
    await client.bills.list({ status: 'open', includes: 'payment' });
    await client.bills.retrieve('b1', { includes: 'payment' });
    await client.bills.cancel('b1');
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['post', '/bills/lookup'],
      ['post', '/bills'],
      ['get', '/bills?status=open&includes=payment'],
      ['get', '/bills/b1?includes=payment'],
      ['post', '/bills/b1/cancel'],
    ]);
    expect(sent[1].data).toEqual({ barcode: '3419', description: 'Aluguel' });
  });

  it('pays a bill with the Idempotency-Key header', async () => {
    await upag().bills.pay('b1', { expectedAmount: 25000 }, { idempotencyKey: 'bill-b1-1' });
    expect(last()).toMatchObject({
      method: 'post',
      path: '/bills/b1/payments',
      data: { expectedAmount: 25000 },
    });
    expect(last().headers['Idempotency-Key']).toBe('bill-b1-1');
  });

  it('lists, retrieves, cancels and prints bill payments', async () => {
    const client = upag();
    await client.billPayments.list({ bill: 'b1', status: 'paid' });
    await client.billPayments.retrieve('p1');
    await client.billPayments.cancel('p1');
    await client.billPayments.receipt('p1', { format: 'pdf' });
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['get', '/bill-payments?bill=b1&status=paid'],
      ['get', '/bill-payments/p1'],
      ['post', '/bill-payments/p1/cancel'],
      ['get', '/bill-payments/p1/receipt?format=pdf'],
    ]);
  });
});

describe('sub-accounts', () => {
  it('creates, lists, retrieves and rolls the key', async () => {
    const client = upag();
    await client.subAccounts.create({ type: 'individual' } as any);
    await client.subAccounts.list({ limit: 20, offset: 40 });
    await client.subAccounts.retrieve('s1');
    await client.subAccounts.rollApiKey('s1');
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['post', '/sub-accounts'],
      ['get', '/sub-accounts?limit=20&offset=40'],
      ['get', '/sub-accounts/s1'],
      ['post', '/sub-accounts/s1/api-key/roll'],
    ]);
  });
});

describe('apps', () => {
  it('covers every app route', async () => {
    const client = upag();
    await client.apps.create({ type: 'integration', provider: 'meta', name: 'Pixel', config: {} } as any);
    await client.apps.list({ page: 2 });
    await client.apps.retrieve('a1');
    await client.apps.update('a1', { active: false } as any);
    await client.apps.install('a1');
    await client.apps.verifyScript('a1');
    await client.apps.uninstall('a1');
    await client.apps.delete('a1');
    await client.apps.logs.list('a1', { limit: 5 });
    await client.apps.logs.retrieve('a1', 'l1');
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['post', '/apps'],
      ['get', '/apps?page=2'],
      ['get', '/apps/a1'],
      ['patch', '/apps/a1'],
      ['post', '/apps/a1/install'],
      ['get', '/apps/a1/script'],
      ['delete', '/apps/a1/uninstall'],
      ['delete', '/apps/a1'],
      ['get', '/apps/a1/logs?limit=5'],
      ['get', '/apps/a1/logs/l1'],
    ]);
  });
});

describe('customer balance', () => {
  it('reads the balance and its transactions', async () => {
    const client = upag();
    await client.customers.balance.retrieve('c1');
    await client.customers.balanceTransactions.create('c1', { amount: -5000, description: 'Crédito' });
    await client.customers.balanceTransactions.list('c1', { page: 1 });
    await client.customers.balanceTransactions.retrieve('c1', 'bt1');
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['get', '/customers/c1/balance'],
      ['post', '/customers/c1/balance-transactions'],
      ['get', '/customers/c1/balance-transactions?page=1'],
      ['get', '/customers/c1/balance-transactions/bt1'],
    ]);
    expect(sent[1].data).toEqual({ amount: -5000, description: 'Crédito' });
  });
});

describe('subscriptions', () => {
  it('previews a proration', async () => {
    await upag().subscriptions.proration('s1', { items: [{ item: 'i1', price: 'p2' }] });
    expect(last()).toMatchObject({
      method: 'post',
      path: '/subscriptions/s1/proration',
      data: { items: [{ item: 'i1', price: 'p2' }] },
    });
  });

  it('applies, lists and deletes a discount', async () => {
    const client = upag();
    await client.subscriptions.applyDiscount('s1', { coupon: 'BEMVINDO10' });
    await client.subscriptions.listDiscounts('s1');
    await client.subscriptions.deleteDiscount('s1', 'd1');
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['post', '/subscriptions/s1/discounts'],
      ['get', '/subscriptions/s1/discounts'],
      ['delete', '/subscriptions/s1/discounts/d1'],
    ]);
    expect(sent[0].data).toEqual({ coupon: 'BEMVINDO10' });
  });
});

describe('checkout sessions', () => {
  it('lists the apps of a session', async () => {
    await upag().checkoutSessions.listApps('cs1');
    expect(last()).toMatchObject({ method: 'get', path: '/checkout/sessions/cs1/apps' });
  });
});

describe('transfers', () => {
  it('sends the Idempotency-Key header when given', async () => {
    await upag().transfers.create(
      { type: 'key', pixKey: 'a@b.com', pixKeyType: 'email', amount: 100 },
      { idempotencyKey: 'payout-1' }
    );
    expect(last().headers['Idempotency-Key']).toBe('payout-1');
  });

  it('sends no Idempotency-Key header without one', async () => {
    await upag().transfers.create({ type: 'hash', hash: '000201' });
    expect(last().headers['Idempotency-Key']).toBeUndefined();
  });
});

describe('refunds', () => {
  it('refunds a charge with the Idempotency-Key header', async () => {
    reply.data = { id: 'r1', status: 'pending', amount: 3000 };
    const refund = await upag().charges.refunds.create(
      'ch1',
      { amount: 3000, customerMessage: 'Devolução parcial' },
      { idempotencyKey: 'refund-ch1-1' }
    );
    expect(last()).toMatchObject({
      method: 'post',
      path: '/charges/ch1/refunds',
      data: { amount: 3000, customerMessage: 'Devolução parcial' },
    });
    expect(last().headers['Idempotency-Key']).toBe('refund-ch1-1');
    expect(refund.status).toBe('pending');
  });

  it('sends no Idempotency-Key header without one', async () => {
    await upag().charges.refunds.create('ch1', { amount: 100 });
    expect(last().headers['Idempotency-Key']).toBeUndefined();
  });

  it('lists and retrieves refunds by charge and across the account', async () => {
    const client = upag();
    await client.charges.refunds.list('ch1', { page: 2 });
    await client.charges.refunds.retrieve('ch1', 'r1');
    await client.refunds.list({ limit: 50 });
    await client.refunds.retrieve('r1');
    expect(sent.map((s) => [s.method, s.path])).toEqual([
      ['get', '/charges/ch1/refunds?page=2'],
      ['get', '/charges/ch1/refunds/r1'],
      ['get', '/refunds?limit=50'],
      ['get', '/refunds/r1'],
    ]);
  });
});
