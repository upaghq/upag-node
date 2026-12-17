import { UpagConfig } from './types';
import { HttpClient } from './utils/http-client';
import { Customers } from './resources/customers';
import { Products } from './resources/products';
import { Prices } from './resources/prices';
import { CheckoutSessions } from './resources/checkout-sessions';
import { CheckoutLayouts } from './resources/checkout-layouts';
import { BillingPortal } from './resources/billing-portal';
import { Portal } from './resources/portal';
import { Subscriptions } from './resources/subscriptions';
import { Invoices } from './resources/invoices';
import { PaymentLinks } from './resources/payment-links';
import { Coupons } from './resources/coupons';
import { Transfers } from './resources/transfers';
import { Webhooks } from './resources/webhooks';
import { WebhookEvents } from './resources/webhook-events';
import { Cards } from './resources/cards';
import { Files } from './resources/files';
import { Charges } from './resources/charges';
import { ThreeDSecure } from './resources/three-d-secure';
import { Me } from './resources/me';
import { Balance } from './resources/balance';
import { Transactions } from './resources/transactions';
import { Receivables } from './resources/receivables';
import { Simulate } from './resources/simulate';
import { Disputes } from './resources/disputes';
import { Refunds } from './resources/refunds';
import { Bills } from './resources/bills';
import { BillPayments } from './resources/bill-payments';
import { SubAccounts } from './resources/sub-accounts';
import { Apps } from './resources/apps';

export class Upag {
  private http: HttpClient;

  public readonly customers: Customers;
  public readonly products: Products;
  public readonly prices: Prices;
  public readonly checkoutSessions: CheckoutSessions;
  public readonly checkoutLayouts: CheckoutLayouts;
  public readonly billingPortal: BillingPortal;
  public readonly portal: Portal;
  public readonly subscriptions: Subscriptions;
  public readonly invoices: Invoices;
  public readonly paymentLinks: PaymentLinks;
  public readonly coupons: Coupons;
  public readonly transfers: Transfers;
  public readonly webhooks: Webhooks;
  public readonly webhookEvents: WebhookEvents;
  public readonly cards: Cards;
  public readonly files: Files;
  public readonly charges: Charges;
  public readonly threeDSecure: ThreeDSecure;
  public readonly me: Me;
  public readonly balance: Balance;
  public readonly transactions: Transactions;
  public readonly receivables: Receivables;
  public readonly simulate: Simulate;
  public readonly disputes: Disputes;
  public readonly refunds: Refunds;
  public readonly bills: Bills;
  public readonly billPayments: BillPayments;
  public readonly subAccounts: SubAccounts;
  public readonly apps: Apps;

  constructor(apiKey: string);
  constructor(config: UpagConfig);
  constructor(apiKeyOrConfig: string | UpagConfig) {
    const config: UpagConfig = typeof apiKeyOrConfig === 'string'
      ? { apiKey: apiKeyOrConfig }
      : apiKeyOrConfig;

    if (!config.apiKey) {
      throw new Error('API key is required');
    }

    this.http = new HttpClient(config);

    this.customers = new Customers(this.http);
    this.products = new Products(this.http);
    this.prices = new Prices(this.http);
    this.checkoutSessions = new CheckoutSessions(this.http);
    this.checkoutLayouts = new CheckoutLayouts(this.http);
    this.billingPortal = new BillingPortal(this.http);
    this.portal = new Portal(this.http);
    this.subscriptions = new Subscriptions(this.http);
    this.invoices = new Invoices(this.http);
    this.paymentLinks = new PaymentLinks(this.http);
    this.coupons = new Coupons(this.http);
    this.transfers = new Transfers(this.http);
    this.webhooks = new Webhooks(this.http);
    this.webhookEvents = new WebhookEvents(this.http);
    this.cards = new Cards(this.http);
    this.files = new Files(this.http);
    this.charges = new Charges(this.http);
    this.threeDSecure = new ThreeDSecure(this.http);
    this.me = new Me(this.http);
    this.balance = new Balance(this.http);
    this.transactions = new Transactions(this.http);
    this.receivables = new Receivables(this.http);
    this.simulate = new Simulate(this.http);
    this.disputes = new Disputes(this.http);
    this.refunds = new Refunds(this.http);
    this.bills = new Bills(this.http);
    this.billPayments = new BillPayments(this.http);
    this.subAccounts = new SubAccounts(this.http);
    this.apps = new Apps(this.http);
  }
}
