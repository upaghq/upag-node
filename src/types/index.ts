export interface UpagConfig {
  apiKey: string;
  timeout?: number;
  /** Overrides the host inferred from the key (`sk_test_` → sandbox). */
  baseURL?: string;
  /** Appended to the `User-Agent` after `upag-node/<version>`, e.g. `my-app/1.2.0`. */
  userAgent?: string;
}

export interface ListResponse<T> {
  data: T[];
  count: number;
}

export interface ListParams {
  /** @default 1 */
  page?: number;
  /** @default 15 */
  limit?: number;
}

export interface IdempotentRequestOptions {
  /** Sent as the `Idempotency-Key` header (max 255 characters). */
  idempotencyKey?: string;
}

export type Currency = 'brl' | 'usd';
export type BillingType = 'one_time' | 'recurring';
export type RecurringInterval = 'day' | 'week' | 'month' | 'year';
export type PaymentMethodType = 'pix' | 'card' | 'boleto';
export type BillingAddressCollection = 'auto' | 'required' | 'none';
export type ApplyAt = 'now' | 'period_end';

export type DocumentType = 'cpf' | 'cnpj';

export interface Phone {
  countryCode: string;
  areaCode: string;
  number: string;
}

export interface Address {
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zip?: string | null;
}

export interface CustomerInput {
  name: string;
  document: { type: DocumentType; number: string };
  email?: string | null;
  phone?: Phone | null;
  address?: Address | null;
}

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  document: { type: DocumentType; number: string };
  phone: Phone | null;
  address: Address;
  createdAt: string;
  updatedAt: string;
}

export type CreateCustomerParams = CustomerInput;
export type UpdateCustomerParams = Partial<Omit<CustomerInput, 'document'>>;
export type ListCustomersParams = ListParams;

export type CardBrand =
  | 'visa'
  | 'mastercard'
  | 'elo'
  | 'amex'
  | 'hipercard'
  | 'diners'
  | 'discover'
  | 'jcb'
  | 'aura'
  | 'unknown';
export type CardFunding = 'credit' | 'debit' | 'prepaid' | 'unknown';
export type CardWallet = 'apple_pay' | 'google_pay';
export type CardStatus = 'active' | 'invalid' | 'removed';

export interface Card {
  id: string;
  customer: string | null;
  brand: CardBrand;
  firstDigits: string;
  lastDigits: string;
  holderName: string;
  expirationMonth: number;
  expirationYear: number;
  funding: CardFunding | null;
  wallet: CardWallet | null;
  status: CardStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCardParams {
  /** Card number, 13 to 19 digits, no spaces or dashes. */
  number: string;
  /** 1 to 12. */
  expirationMonth: number;
  /** Four-digit year. */
  expirationYear: number;
  /** Security code, 3 or 4 digits. */
  cvv: string;
  /** Letters and spaces only, 2 to 64 characters (no accents or punctuation). */
  holderName: string;
  /**
   * UUID of a customer of your account. With a secret key the card is attached to it on
   * creation. A publishable key ignores it and creates a card with no customer.
   */
  customer?: string;
}

export interface AttachCardParams {
  /** UUID of the card to attach. */
  card: string;
}

/** Pagination of `customers.cards.list`. */
export type ListCardsParams = ListParams;

export type ThreeDSecureSessionStatus =
  | 'requires_action'
  | 'completed'
  | 'failed'
  | 'canceled'
  | 'expired';

export interface ThreeDSecureSession {
  id: string;
  status: ThreeDSecureSessionStatus;
  /** What the card will be charged, in cents. Fixed when the session is created. */
  finalAmount: number;
  card: string;
  expiresAt: string;
}

export interface CreatedThreeDSecureSession extends ThreeDSecureSession {
  /**
   * Hand this to your checkout page and to nobody else; the browser SDK needs it to
   * run the authentication. It is shown only here and never returned again.
   */
  clientSecret: string;
}

export interface CreateThreeDSecureSessionParams {
  /** List price in cents, up to 2,147,483,647. Send exactly what the charge will carry. */
  amount: number;
  /** 1 to 12. Defaults to 1. */
  installments?: number;
  /** UUID of a tokenized card of your account. */
  card: string;
  /** A customer UUID, or an inline customer used for this authentication only. */
  customer: string | CustomerInput;
  /** Name shown on the bank's challenge screen, up to 255 characters. */
  softDescriptor?: string;
  /** Sandbox only: always show the bank challenge. */
  forceChallenge?: boolean;
}

export type ChargeType = 'pix' | 'card' | 'boleto';
export type ChargeStatus =
  | 'pending'
  | 'paid'
  | 'expired'
  | 'failed'
  | 'in_review'
  | 'refunded'
  | 'partially_refunded'
  | 'chargeback';
/** Why a charge failed. Set when `status` is `failed`, `null` otherwise. */
export type ChargeFailureCode =
  | 'card_declined'
  | 'card_expired'
  | 'card_blocked'
  | 'card_invalid'
  | 'card_invalid_number'
  | 'card_invalid_cvv'
  | 'insufficient_funds'
  | 'installments_exceeded'
  | 'fraud_suspected'
  | 'antifraud_declined'
  | 'authentication_failed'
  | 'issuer_unavailable'
  | 'processing_error'
  | 'unknown';
export type ChargeItemKind = 'physical' | 'digital' | 'shipping' | 'other';

export interface ChargeItemParams {
  externalId?: string;
  kind?: ChargeItemKind;
  sku?: string;
  name: string;
  url?: string;
  quantity: number;
  /** In cents. */
  unitAmount: number;
}

export interface ChargeItem {
  id: string;
  externalId: string | null;
  kind: ChargeItemKind;
  sku: string | null;
  name: string;
  url: string | null;
  quantity: number;
  unitAmount: number;
  amount: number;
  createdAt: string;
}

export interface ChargeSplitParams {
  account: string;
  /** In cents, greater than zero. */
  amount: number;
}

export interface ChargeSplit {
  id: string;
  type: 'mdr' | 'account';
  status: 'pending' | 'processing' | 'paid' | 'failed';
  amount: number;
  account?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChargeLocation {
  city?: string | null;
  /** Two-letter code. */
  state?: string | null;
  /** Two-letter code. */
  country?: string | null;
  zip?: string | null;
}

interface BaseCreateChargeParams {
  /** In cents, greater than zero. */
  amount: number;
  /** Free-text note, 1 to 140 characters. */
  description?: string;
  /** Up to 50 string key-value pairs, returned as sent. */
  meta?: Record<string, string>;
  /** Up to 100 informational items. */
  items?: ChargeItemParams[];
  splits?: ChargeSplitParams[];
}

export interface CreatePixChargeParams extends BaseCreateChargeParams {
  type: 'pix';
  pix?: {
    method: 'dynamic' | 'static';
    /** ISO 8601 expiry of a dynamic charge. Not accepted for static. */
    dueDate?: string;
  };
  /** A customer UUID, or an inline customer. Required for dynamic Pix. */
  customer?: string | CustomerInput;
}

export interface CreateCardChargeParams extends BaseCreateChargeParams {
  type: 'card';
  /** UUID of a tokenized card. With a 3D Secure session, it must be the session's card. */
  card: string;
  /** Required on card charges. */
  customer: string | (CustomerInput & { ipAddress?: string });
  /** 1 to 12. Defaults to 1. With a 3D Secure session it must match the session. */
  installments?: number;
  /** Shown on the payer's statement, up to 13 characters. */
  softDescriptor?: string;
  /** Where the payer appears to be. Never stored on the customer. */
  location?: ChargeLocation;
  /** A completed 3D Secure session for this card, amount and installments. */
  threeDSecureSession?: string;
  /** Public IPv4 or IPv6 of the payer. */
  ipAddress?: string;
}

export type CreateChargeParams = CreatePixChargeParams | CreateCardChargeParams;

export interface Charge {
  id: string;
  type: ChargeType;
  status: ChargeStatus;
  amount: number;
  /** Cents returned to the payer by completed refunds. */
  refundedAmount: number;
  /** `true` once a refund completed (`refundedAmount > 0`), full or partial. */
  refunded: boolean;
  /** Why the charge failed, `null` when it did not. */
  failureCode: ChargeFailureCode | null;
  description: string | null;
  meta: Record<string, string> | null;
  /** The customer id, the expanded customer when `includes=customer`, or `null`. */
  customer: string | Customer | null;
  /**
   * Always present on `charges.retrieve`. On `charges.list` it is present only
   * with `includes=items`.
   */
  items?: ChargeItem[];
  pix?: {
    reference: string | null;
    qrCode: string | null;
    expiresAt: string | null;
  };
  card?: {
    id: string;
    installments: number;
    nsu: string | null;
    authorizationCode: string | null;
    acquirerStatusCode: string | null;
  };
  boleto?: {
    barcode: string | null;
    digitableLine: string | null;
    pdfUrl: string | null;
    dueDate: string | null;
    daysAfterDue: number | null;
    paidAmount: number | null;
    paymentDate: string | null;
    creditDate: string | null;
  };
  splits: ChargeSplit[];
  ipAddress: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListChargesParams extends ListParams {
  /** Only the charges of this customer UUID. An unknown customer returns an empty list. */
  customer?: string;
  /** `items`, `customer`, or both, comma separated. `retrieve` always returns `items`. */
  includes?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePriceFields {
  name: string;
  /** In cents, min 100. */
  amount: number;
  currency: Currency;
  billingType: BillingType;
  interval?: RecurringInterval | null;
  intervalCount?: number | null;
  metadata?: Record<string, string | boolean>;
}

export interface CreateProductParams {
  name: string;
  description: string;
  image?: string;
  defaultPrice?: CreatePriceFields;
}

export interface UpdateProductParams {
  name?: string;
  description?: string;
  image?: string;
}

export type ListProductsParams = ListParams;

export interface Price {
  id: string;
  name: string;
  billingType: BillingType;
  interval: RecurringInterval | null;
  intervalCount: number | null;
  currency: Currency;
  amount: number;
  metadata: Record<string, string | boolean>;
  createdAt: string;
  updatedAt: string;
}

export type CreatePriceParams = CreatePriceFields;

export interface UpdatePriceParams {
  name?: string;
  amount?: number;
  intervalCount?: number;
  metadata?: Record<string, string | boolean>;
}

export type ListPricesParams = ListParams;

export type InvoiceStatus = 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
export type InvoiceBillingReason =
  | 'subscription_create'
  | 'subscription_cycle'
  | 'subscription_update'
  | 'checkout'
  | 'manual';

export interface PayPixParams {
  method: 'pix';
  dueDate?: string;
}

export interface PayCardParams {
  method: 'card';
  card: string;
  installments?: number;
  threeDSecureSession?: string;
  ipAddress?: string;
  location?: ChargeLocation;
  softDescriptor?: string;
}

export type PayInvoiceParams = PayPixParams | PayCardParams;

/** The backend sets the due date; the customer needs a full address and phone. On a subscription a new boleto is issued each cycle. */
export interface PayBoletoParams {
  method: 'boleto';
}

export interface InvoiceItemParams {
  price: string;
  quantity: number;
}

export interface InvoiceItem {
  id: string;
  /** `null` on a line without a catalog price (a `fixed_amount` payment link). */
  product: string | null;
  price: string | null;
  name: string;
  amount: number;
  quantity: number;
  totalAmount: number;
}

export interface InvoiceDiscount {
  id: string;
  item: string;
  coupon: string;
  type: 'coupon';
  amount: number;
}

/** Customer balance applied to the invoice when it opened. */
export interface InvoiceAdjustment {
  id: string;
  /** Cents; negative when a credit lowered the amount due. */
  amount: number;
  customerBalanceTransaction: string;
}

export interface InvoicePayment {
  charge: string;
  type: ChargeType;
  status: ChargeStatus;
  settledAt: string | null;
  createdAt: string;
}

export interface Invoice {
  id: string;
  customer: string;
  /** The id of the saved payment method, or `null`. Not the `pix` / `card` value of `Subscription.paymentMethod`. */
  paymentMethod: string | null;
  subscription: string | null;
  status: InvoiceStatus;
  billingReason: InvoiceBillingReason;
  currency: Currency;
  description: string | null;
  amountDue: number;
  amountPaid: number;
  attemptCount: number;
  dueDate: string | null;
  paidAt: string | null;
  /** The invoice's public page, where the payer pays it. `null` while it is a draft. */
  hostedUrl: string | null;
  items: InvoiceItem[];
  discounts: InvoiceDiscount[];
  adjustments: InvoiceAdjustment[];
  payments: InvoicePayment[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceParams {
  customer: string;
  description?: string | null;
  dueDate?: string | null;
  items: InvoiceItemParams[];
  open?: boolean;
}

export interface UpdateInvoiceParams {
  open?: boolean;
}

export interface ListInvoicesParams extends ListParams {
  id?: string;
  status?: InvoiceStatus;
  customer?: string;
}

export interface UpcomingInvoiceParams {
  subscription: string;
}

export interface CreateInvoiceItemParams {
  price: string;
  quantity: number;
}

export interface UpdateInvoiceItemParams {
  price?: string;
  quantity?: number;
}

export interface UpcomingInvoiceItem {
  product: string;
  price: string;
  name: string;
  amount: number;
  quantity: number;
  totalAmount: number;
}

export interface UpcomingInvoice {
  subscription: string;
  customer: string;
  currency: Currency;
  periodStart: string;
  periodEnd: string;
  amountDue: number;
  items: UpcomingInvoiceItem[];
}

export type SubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'past_due'
  | 'trialing'
  | 'incomplete'
  | 'paused'
  | 'void';
export type SubscriptionPaymentMethod = 'pix' | 'card';
export type CancellationReason =
  | 'low_quality'
  | 'missing_features'
  | 'other'
  | 'switched_service'
  | 'too_complex'
  | 'too_expensive'
  | 'unused'
  /** Set by Upag: the trial ended with no payment method on file and `missingPaymentMethod` was `cancel`. Not accepted on cancel. */
  | 'missing_payment_method';
export type TrialEndBehavior = 'create_invoice' | 'cancel';
export type TrialInterval = 'day' | 'week' | 'month';
export type PaymentMethodCollection = 'always' | 'if_required';
export type ScheduledChangeOperation = 'add' | 'update' | 'remove';

export interface SubscriptionItem {
  id: string;
  product: string;
  price: string;
  name: string;
  amount: number;
  quantity: number;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  customer: string;
  paymentMethod: SubscriptionPaymentMethod | null;
  card: string | null;
  status: SubscriptionStatus;
  currency: Currency;
  interval: RecurringInterval;
  intervalCount: number;
  cancelAtPeriodEnd: boolean;
  /** Billing periods the subscription lasts; `null` renews until canceled. */
  maxCycles: number | null;
  /** Periods started so far, the current one included; `0` before the first. */
  currentCycle: number;
  startDate: string | null;
  endDate: string | null;
  trialStartDate: string | null;
  trialEndDate: string | null;
  /** What happens when the trial ends with no payment method. `null` when there was no trial. */
  trialEndBehavior: TrialEndBehavior | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  canceledAt: string | null;
  cancellationReason: CancellationReason | null;
  items: SubscriptionItem[];
  /** The coupon applied to the next invoices, `null` when there is none. */
  discount: SubscriptionDiscount | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionDiscount {
  id: string;
  subscription: string;
  coupon: string;
  /** The last `currentCycle` the coupon discounts; `null` discounts every cycle. */
  lastCycle: number | null;
  startedAt: string;
}

export interface ApplySubscriptionDiscountParams {
  /** The coupon's code or id. */
  coupon: string;
}

export type ProrationItemParams =
  | { item: string; price?: string; quantity?: number }
  | { item: string; deleted: true }
  | { price: string; quantity?: number };

export interface ProrationParams {
  /** At least one change; each subscription item may appear once. */
  items: ProrationItemParams[];
}

export interface CreateSubscriptionParams {
  customer: string;
  /** Required unless `trialEnd` is set. */
  paymentMethod?: SubscriptionPaymentMethod;
  /** Required when `paymentMethod` is `card`. */
  card?: string;
  trialEnd?: string;
  /** Billing periods the subscription lasts. Omit or `null` to renew until canceled. */
  maxCycles?: number | null;
  items: { price: string; quantity?: number }[];
}

export interface UpdateSubscriptionParams {
  paymentMethod?: SubscriptionPaymentMethod;
  card?: string;
  cancelAtPeriodEnd?: boolean;
  /** `null` removes the limit. */
  maxCycles?: number | null;
}

export interface CancelSubscriptionParams {
  atPeriodEnd?: boolean;
  reason?: Exclude<CancellationReason, 'missing_payment_method'>;
}

export interface ListSubscriptionsParams extends ListParams {
  id?: string;
  status?: SubscriptionStatus;
  customer?: string;
  cancelAtPeriodEnd?: boolean;
}

export interface CreateSubscriptionItemParams {
  price: string;
  quantity?: number;
  applyAt?: ApplyAt;
}

export interface UpdateSubscriptionItemParams {
  price?: string;
  quantity?: number;
  applyAt?: ApplyAt;
}

export interface DeleteSubscriptionItemParams {
  applyAt?: ApplyAt;
}

export interface SubscriptionScheduledChange {
  id: string;
  subscription: string;
  operation: ScheduledChangeOperation;
  item: string | null;
  price: string | null;
  quantity: number | null;
  createdAt: string;
}

export type CheckoutSessionStatus = 'open' | 'complete' | 'expired';

/** A relative trial, counted from the moment the subscription is created. Up to 730 days: `day` ≤ 730, `week` ≤ 104, `month` ≤ 24. */
export interface TrialDuration {
  interval: TrialInterval;
  intervalCount: number;
}

export interface TrialSettings {
  endBehavior: {
    /** @default 'create_invoice' */
    missingPaymentMethod: TrialEndBehavior;
  };
}

/**
 * Trial of the subscription an offer creates. The trial is a property of the
 * link or session, not of the price. Needs at least one recurring item.
 */
export interface PaymentLinkSubscriptionDataParams {
  /** `null` removes the trial. */
  trial?: TrialDuration | null;
  trialSettings?: { endBehavior?: { missingPaymentMethod?: TrialEndBehavior } };
}

/** A session takes either a relative `trial` or an absolute `trialEnd`, never both. */
export interface CheckoutSessionSubscriptionDataParams extends PaymentLinkSubscriptionDataParams {
  /** At least 48 hours from now. Unix seconds or an ISO date. */
  trialEnd?: number | string;
}

export interface PaymentLinkSubscriptionData {
  trial: TrialDuration | null;
  trialSettings: TrialSettings;
}

export interface CheckoutSessionSubscriptionData extends PaymentLinkSubscriptionData {
  trialEnd: string | null;
}

export interface CheckoutSessionItem {
  id: string;
  /** `null` on an item without a catalog price (a `fixed_amount` payment link). */
  price: string | null;
  /** Set only when `price` is `null`. */
  name: string | null;
  /** Unit amount in cents. Set only when `price` is `null`. */
  amount: number | null;
  quantity: number;
}

export interface CheckoutSessionBump {
  id: string;
  price: string;
  quantity: number;
  amount: number;
  title: string | null;
  description: string | null;
}

export interface CheckoutSessionDiscount {
  id: string;
  item: string;
  coupon: string;
  type: 'coupon';
  amount: number;
}

export interface CheckoutSession {
  id: string;
  customer: string | null;
  checkoutLayout: string | null;
  paymentLink: string | null;
  paymentMethods: PaymentMethodType[];
  subscriptionData: CheckoutSessionSubscriptionData;
  /** `if_required` lets a session with nothing to pay today finish without a payment method. */
  paymentMethodCollection: PaymentMethodCollection;
  status: CheckoutSessionStatus;
  url: string;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  billingAddressCollection: BillingAddressCollection;
  successUrl: string | null;
  cancelUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  country: string | null;
  region: string | null;
  city: string | null;
  invoice: string | null;
  /** The subscription the session created, once it has. */
  subscription: string | null;
  couponEnabled: boolean;
  couponCode: string | null;
  items: CheckoutSessionItem[];
  bumps: CheckoutSessionBump[];
  discounts: CheckoutSessionDiscount[];
}

export interface CreateCheckoutSessionParams {
  customer?: string | null;
  items: { price: string; quantity: number }[];
  bumps?: {
    price: string;
    quantity?: number;
    title?: string | null;
    description?: string | null;
  }[];
  paymentMethods?: PaymentMethodType[];
  successUrl?: string | null;
  cancelUrl?: string | null;
  billingAddressCollection?: BillingAddressCollection;
  couponEnabled?: boolean;
  subscriptionData?: CheckoutSessionSubscriptionDataParams;
  /**
   * @default 'always'. With a trial, `always` needs `card` among `paymentMethods`.
   */
  paymentMethodCollection?: PaymentMethodCollection;
  expiresAt?: string | null;
}

export interface UpdateCheckoutSessionParams {
  customer?: string | null;
  paymentMethods?: PaymentMethodType[];
  successUrl?: string | null;
  cancelUrl?: string | null;
}

export interface ListCheckoutSessionsParams extends ListParams {
  id?: string;
  status?: CheckoutSessionStatus;
  customer?: string;
}

/**
 * A card to keep for the subscription when nothing is charged today (a trial
 * covers every item). A card already tokenized through `cards.create`.
 */
export interface ConfirmPaymentMethodParams {
  type: 'card';
  card: string;
}

interface ConfirmCheckoutSessionBase {
  customer: string | CustomerInput;
  bumps?: string[];
}

/** An amount is due today: pay it with `charge`. */
export interface ConfirmCheckoutSessionWithCharge extends ConfirmCheckoutSessionBase {
  charge: PayInvoiceParams | PayBoletoParams;
  paymentMethod?: never;
}

/**
 * Nothing is due today: no charge and no invoice are created, so send no
 * `charge`. `paymentMethod` is required when `paymentMethodCollection` is
 * `always` and optional under `if_required`.
 */
export interface ConfirmCheckoutSessionWithPaymentMethod extends ConfirmCheckoutSessionBase {
  charge?: never;
  paymentMethod?: ConfirmPaymentMethodParams;
}

export type ConfirmCheckoutSessionParams =
  | ConfirmCheckoutSessionWithCharge
  | ConfirmCheckoutSessionWithPaymentMethod;

/** An invoice payment on a confirm response: `charge` is the charge itself when it was created by the call. */
export interface ConfirmedInvoicePayment extends Omit<InvoicePayment, 'charge'> {
  charge: string | Charge;
}

export interface ConfirmedInvoice extends Omit<Invoice, 'payments'> {
  payments: ConfirmedInvoicePayment[];
}

/**
 * What `checkoutSessions.confirm` returns: the session, with the paying
 * `customer` expanded and the `charge` and `invoice` the call created. `charge`
 * and `invoice` are `null` when nothing was due today.
 */
export interface ConfirmCheckoutSessionResponse extends Omit<CheckoutSession, 'customer' | 'invoice'> {
  customer: Customer;
  charge: Charge | null;
  invoice: ConfirmedInvoice | null;
}

/** Opens a 3D Secure session for the checkout. The amount comes from the session, never from you. */
export interface CreateCheckoutThreeDSecureSessionParams {
  /** UUID of a card tokenized through `cards.create`. */
  card: string;
  /** 1 to 12. Defaults to 1. */
  installments?: number;
  /** A customer UUID, or the payer's data. */
  customer: string | CustomerInput;
  /** Ids of the session's bumps the payer accepted. */
  bumps?: string[];
  /** Sandbox only: always show the bank challenge. */
  forceChallenge?: boolean;
}

export interface ApplyCouponParams {
  code: string;
}

export interface CheckoutLayoutTheme {
  radius: string;
  font?: string;
  background: string;
  foreground: string;
  card: string;
  'card-foreground': string;
  popover: string;
  'popover-foreground': string;
  primary: string;
  'primary-foreground': string;
  secondary: string;
  'secondary-foreground': string;
  muted: string;
  'muted-foreground': string;
  accent: string;
  'accent-foreground': string;
  destructive: string;
  'destructive-foreground': string;
  success: string;
  'success-foreground': string;
  warning: string;
  'warning-foreground': string;
  border: string;
  input: string;
  ring: string;
}

export interface CheckoutLayout {
  id: string;
  name: string;
  theme: CheckoutLayoutTheme | null;
  favicon: string | null;
  desktop: Record<string, unknown> | null;
  mobile: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCheckoutLayoutParams {
  name: string;
  theme?: CheckoutLayoutTheme;
  favicon?: string | null;
  desktop?: Record<string, unknown> | null;
  mobile?: Record<string, unknown> | null;
}

export type UpdateCheckoutLayoutParams = Partial<CreateCheckoutLayoutParams>;
export type ListCheckoutLayoutsParams = ListParams;

export type BillingPortalProrationBehavior = 'create_prorations' | 'none';
export type BillingPortalDowngradeTiming = 'period_end' | 'immediately';
export type BillingPortalFlowType = 'payment_method_update' | 'subscription_update';

/** Opens the portal on one task for one subscription, instead of the full portal. */
export interface BillingPortalFlow {
  type: BillingPortalFlowType;
  subscription: string;
}

export interface BillingPortalConfigurationProduct {
  product: string;
  /** Recurring, active prices of `product` the customer may switch to. */
  prices: string[];
}

export interface BillingPortalConfiguration {
  id: string;
  /** `null` on the default the API creates on demand. */
  name: string | null;
  isDefault: boolean;
  active: boolean;
  paymentMethodUpdate: boolean;
  subscriptionUpdate: boolean;
  prorationBehavior: BillingPortalProrationBehavior;
  downgradeTiming: BillingPortalDowngradeTiming;
  defaultReturnUrl: string | null;
  products: BillingPortalConfigurationProduct[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateBillingPortalConfigurationParams {
  name?: string | null;
  /** Unsets the previous default. A default must be active. */
  isDefault?: boolean;
  active?: boolean;
  /** @default true */
  paymentMethodUpdate?: boolean;
  /** Needs at least one price in `products`. @default false */
  subscriptionUpdate?: boolean;
  /** @default 'create_prorations' */
  prorationBehavior?: BillingPortalProrationBehavior;
  /** @default 'period_end' */
  downgradeTiming?: BillingPortalDowngradeTiming;
  defaultReturnUrl?: string | null;
  /** Up to 10 products with 1 to 20 prices each. On update it replaces the whole set. */
  products?: BillingPortalConfigurationProduct[];
}

export type UpdateBillingPortalConfigurationParams = CreateBillingPortalConfigurationParams;
export type ListBillingPortalConfigurationsParams = ListParams;

/** A session copies its configuration when created; later edits to the configuration do not reach it. */
export interface BillingPortalSession {
  id: string;
  customer: string;
  configuration: string;
  flow: BillingPortalFlow | null;
  returnUrl: string | null;
  paymentMethodUpdate: boolean;
  subscriptionUpdate: boolean;
  prorationBehavior: BillingPortalProrationBehavior;
  downgradeTiming: BillingPortalDowngradeTiming;
  expiresAt: string;
  createdAt: string;
}

export interface CreatedBillingPortalSession extends BillingPortalSession {
  /** The portal address, whose last path segment is the session token. Shown only here. */
  url: string;
}

export interface CreateBillingPortalSessionParams {
  customer: string;
  /** Omitted: the account's default configuration, created on demand. */
  configuration?: string;
  /** Omitted: the configuration's `defaultReturnUrl`. */
  returnUrl?: string;
  flow?: BillingPortalFlow;
  /** Seconds the link stays valid, 60 to 86400. @default 3600 */
  expiresIn?: number;
}

export interface PortalCard {
  id: string;
  brand: CardBrand;
  lastDigits: string;
  expirationMonth: number;
  expirationYear: number;
}

/** The session's customer with document and phone partly hidden. */
export interface PortalCustomer {
  id: string;
  name: string;
  email: string | null;
  document: { type: DocumentType; number: string } | null;
  phone?: Phone;
  address?: Address;
  /** Active, unexpired cards, the default one first. */
  cards: PortalCard[];
}

export interface PortalSubscriptionItem extends SubscriptionItem {
  /** Other prices of the item's product the session allows, in the subscription's currency and interval. */
  eligiblePrices: Price[];
}

/** A subscription as the portal returns it. Unlike `Subscription`, it may be paid by boleto. */
export interface PortalSubscription extends Omit<Subscription, 'paymentMethod'> {
  paymentMethod: PaymentMethodType | null;
}

export interface PortalOverviewSubscription extends Omit<PortalSubscription, 'items'> {
  items: PortalSubscriptionItem[];
}

export interface PortalOverview {
  session: Pick<
    BillingPortalSession,
    'id' | 'flow' | 'returnUrl' | 'paymentMethodUpdate' | 'subscriptionUpdate' | 'expiresAt'
  >;
  customer: PortalCustomer;
  /** The account's `pk_` key, to tokenize a new card with `cards.create`. */
  publishableKey: string;
  /** The customer's subscriptions that can still change; only the flow's one when the session has a flow. */
  subscriptions: PortalOverviewSubscription[];
  /** Payment methods active on the account. */
  paymentMethods: PaymentMethodType[];
}

export interface AttachPortalCardParams {
  card: string;
}

export interface UpdatePortalPaymentMethodParams {
  paymentMethod: PaymentMethodType;
  /** Required with `card`, rejected with the other methods. */
  card?: string;
}

export interface PortalPlanChangeParams {
  /** The subscription item to switch. */
  item: string;
  /** One of the item's `eligiblePrices`. */
  price: string;
}

export type PortalPlanChangeOutcome = 'applied' | 'scheduled' | 'requires_payment';

export interface ProrationLine {
  type: 'credit' | 'charge';
  /** `null` for an item the change would add. */
  item: string | null;
  price: string;
  description: string;
  /** Cents; negative on a credit. */
  amount: number;
}

export interface Proration {
  subscription: string;
  currency: Currency;
  calculatedAt: string;
  period: { startDate: string; endDate: string };
  lines: ProrationLine[];
  /** Charged now when positive, credited when negative. */
  amountDue: number;
  nextAmount: number;
  items: { item: string | null; price: string; quantity: number; amount: number }[];
}

export interface PortalSubscriptionUpdatePreview {
  outcome: PortalPlanChangeOutcome;
  item: string;
  price: Price;
  quantity: number;
  /** The item's new total per period (`price.amount × quantity`). */
  totalAmount: number;
  /** `null` when the switch is not prorated. */
  proration: Proration | null;
}

export interface PortalSubscriptionUpdate {
  outcome: PortalPlanChangeOutcome;
  /** On `requires_payment` and `scheduled` the item still has the old price. */
  subscription: PortalSubscription;
  checkoutSession: string | null;
  /** Where the customer pays the difference, on `requires_payment`. */
  checkoutUrl: string | null;
  /** The balance credit of an immediate, prorated downgrade. */
  customerBalanceTransaction: string | null;
}

export type FilePurpose =
  | 'business_icon'
  | 'business_logo'
  | 'product_image'
  | 'user_profile_picture'
  | 'checkout_asset'
  | 'dispute_evidence'
  | 'identity_document'
  | 'content_delivery'
  | 'social_contract'
  | 'other';

export interface UpagFile {
  id: string;
  name: string;
  /** Bytes stored. Images are resized and recompressed, and SVGs sanitized, so this can be smaller than the original. */
  size: number;
  contentType: string;
  purpose: FilePurpose;
  /** Public URL of the file. `null` for private purposes. */
  url: string | null;
  /** ISO 8601 timestamp, as sent by the API. */
  createdAt: string;
}

export interface UploadFileParams {
  /**
   * JPEG, PNG, WEBP, PDF or CSV, up to 10 MB, or an SVG for `checkout_asset`. The content is
   * checked, not the type you declare.
   */
  file: Blob | Buffer | Uint8Array;
  /** Name of the uploaded part. Defaults to the `File`'s own name, or `file`. */
  filename?: string;
  purpose: FilePurpose;
  /** Defaults to the file's own name. Up to 255 characters. */
  name?: string;
}

export interface ImportFileParams {
  /** Public https URL the API downloads the file from, up to 5 MB. Internal addresses are refused. */
  url: string;
  purpose: FilePurpose;
  /** Defaults to the last segment of the URL. Up to 255 characters. */
  name?: string;
}

export type CreateFileParams = UploadFileParams | ImportFileParams;

export interface ListFilesParams extends ListParams {
  purpose?: FilePurpose;
}

export interface PaymentLinkItem {
  id: string;
  product: string;
  price: string;
  quantity: number;
  amount: number;
}

export interface PaymentLinkBump {
  id: string;
  product: string;
  price: string;
  quantity: number;
  amount: number;
  title: string | null;
  description: string | null;
}

/** `product` sells catalog prices (`items`); `fixed_amount` charges its own `amount`. */
export type PaymentLinkType = 'product' | 'fixed_amount';

export interface PaymentLink {
  id: string;
  type: PaymentLinkType;
  name: string;
  description: string | null;
  checkoutLayout: string | null;
  active: boolean;
  /** In cents: the fixed amount, or the sum of the items. */
  amount: number;
  url: string;
  paymentMethods: PaymentMethodType[];
  couponEnabled: boolean;
  billingAddressCollection: BillingAddressCollection;
  successUrl: string | null;
  cancelUrl: string | null;
  subscriptionData: PaymentLinkSubscriptionData;
  paymentMethodCollection: PaymentMethodCollection;
  items: PaymentLinkItem[];
  bumps: PaymentLinkBump[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentLinkItemParams {
  price: string;
  quantity: number;
}

export type UpdatePaymentLinkItemParams = Partial<CreatePaymentLinkItemParams>;

export interface CreatePaymentLinkBumpParams {
  price: string;
  quantity?: number;
  amount?: number;
  title?: string | null;
  description?: string | null;
}

export interface UpdatePaymentLinkBumpParams {
  price?: string;
  quantity?: number;
  amount?: number;
  title?: string | null;
  description?: string | null;
}

interface CreatePaymentLinkBaseParams {
  name: string;
  description?: string | null;
  checkoutLayout?: string | null;
  paymentMethods?: PaymentMethodType[];
  billingAddressCollection?: BillingAddressCollection;
  successUrl?: string | null;
  cancelUrl?: string | null;
}

/** A link that sells catalog prices. `type` may be omitted. */
export interface CreateProductPaymentLinkParams extends CreatePaymentLinkBaseParams {
  type?: 'product';
  subscriptionData?: PaymentLinkSubscriptionDataParams;
  paymentMethodCollection?: PaymentMethodCollection;
  items: CreatePaymentLinkItemParams[];
  bumps?: CreatePaymentLinkBumpParams[];
}

/**
 * A link that charges a fixed amount, with no product or price: no items, bumps,
 * trial or coupon. `name` is what the payer sees on the line.
 */
export interface CreateFixedAmountPaymentLinkParams extends CreatePaymentLinkBaseParams {
  type: 'fixed_amount';
  /** In cents, BRL. At least 500 (R$ 5,00). */
  amount: number;
}

export type CreatePaymentLinkParams = CreateProductPaymentLinkParams | CreateFixedAmountPaymentLinkParams;

export interface UpdatePaymentLinkParams {
  name?: string;
  description?: string | null;
  checkoutLayout?: string | null;
  paymentMethods?: PaymentMethodType[];
  billingAddressCollection?: BillingAddressCollection;
  successUrl?: string | null;
  cancelUrl?: string | null;
  active?: boolean;
  couponEnabled?: boolean;
  subscriptionData?: PaymentLinkSubscriptionDataParams;
  paymentMethodCollection?: PaymentMethodCollection;
  /** Only on a `fixed_amount` link. In cents, at least 500. */
  amount?: number;
  /** The type cannot change; sending a different one is refused. */
  type?: PaymentLinkType;
}

export interface ListPaymentLinksParams extends ListParams {
  name?: string;
  active?: boolean;
  product?: string;
  type?: PaymentLinkType;
}

export type CouponType = 'percentage' | 'fixed';
export type CouponAppliesTo = 'all' | 'specific';

interface CouponFields {
  name: string;
  code: string;
  description?: string | null;
  active?: boolean;
  maxUses?: number | null;
  expiresAt?: string | null;
  appliesTo: CouponAppliesTo;
  appliesToProducts?: string[] | null;
}

export interface CreatePercentageCouponParams extends CouponFields {
  type: 'percentage';
  percentOff: number;
}

export interface CreateFixedCouponParams extends CouponFields {
  type: 'fixed';
  amountOff: number;
  currency: Currency;
}

export type CreateCouponParams = CreatePercentageCouponParams | CreateFixedCouponParams;

export interface UpdateCouponParams {
  name?: string;
  description?: string | null;
  active?: boolean;
  maxUses?: number | null;
  expiresAt?: string | null;
  appliesTo?: CouponAppliesTo;
  appliesToProducts?: string[] | null;
}

export interface Coupon {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  type: CouponType;
  code: string;
  currency: Currency | null;
  amountOff: number | null;
  percentOff: number | null;
  uses: number;
  maxUses: number | null;
  appliesTo: CouponAppliesTo;
  appliesToProducts: string[] | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ListCouponsParams = ListParams;

export type TransferStatus =
  | 'awaiting_approval'
  | 'pending'
  | 'processing'
  | 'completed'
  | 'canceled'
  | 'failed';
/** Only `key` and `hash` can be created with an API key. */
export type TransferType = 'key' | 'hash' | 'beneficiary' | 'bank_transfer' | 'card_settlement';
export type TransferMethod = 'pix' | 'ted';
export type TransferDirection = 'in' | 'out';
export type PixKeyType = 'email' | 'phone' | 'cpf' | 'cnpj' | 'random';
export type ReceiptFormat = 'pdf' | 'image';

export interface ListTransfersParams extends ListParams {
  direction?: TransferDirection;
}

export type TransferLookupParams =
  | { type: 'key'; value: string }
  | { type: 'hash'; value: string }
  | { type: 'beneficiary'; beneficiary: string; beneficiaryAccount: string };

export type CreateTransferParams =
  | {
      type: 'key';
      pixKey: string;
      pixKeyType: PixKeyType;
      amount: number;
      description?: string;
      paymentDate?: string;
    }
  | {
      type: 'hash';
      hash: string;
      description?: string;
      paymentDate?: string;
    };

export interface TransferLookup {
  type: 'key' | 'hash';
  isBeneficiary: boolean;
  pixKey: string;
  name: string;
  tradingName: string | null;
  taxNumber: string;
  ispb: string;
  bank: string;
  bankName: string;
  branch: string | null;
  account: string | null;
  accountType: string | null;
  pixKeyType?: string | number;
  accountDigit?: string | null;
  hash?: string;
  /** Hash lookups only. A decimal string in reais straight from the QR code, not cents. */
  originalValue?: string;
  /** Hash lookups only. A decimal string in reais, not cents. */
  finalValue?: string;
  dueDate?: string | null;
  description?: string | null;
}

export interface TransferParty {
  name: string;
  /**
   * Digits only on `from` and in webhook payloads. On `to` in API responses it is formatted
   * (`123.456.789-09`). `null` when the bank does not send it; absent on a card settlement's `from`.
   */
  taxNumber?: string | null;
  /** Absent on a card settlement's `from`: the acquirer sends only its name. */
  bankName?: string;
}

export type TransactionSourceType =
  | 'transfer'
  | 'charge'
  | 'charge_split'
  | 'ted_in'
  | 'refund'
  | 'refund_reversal'
  | 'dispute'
  | 'dispute_release'
  | 'bill_payment'
  | 'bill_payment_reversal';

export interface TransferTransaction {
  id: string;
  entryType: 'credit' | 'debit';
  amount: number;
  description: string | null;
  endToEndId: string | null;
  availableAt: string;
  source: { type: TransactionSourceType; id: string };
  createdAt: string;
}

export interface Transfer {
  id: string;
  status: TransferStatus;
  direction: TransferDirection;
  method: TransferMethod;
  type: TransferType;
  amount: number;
  /** Absent on a TED (`method: 'ted'`). */
  pixKey?: string | null;
  /** Absent on a TED (`method: 'ted'`). */
  pixKeyType?: PixKeyType | null;
  from: TransferParty;
  to: TransferParty;
  /** Absent on a TED (`method: 'ted'`). */
  endToEndId?: string | null;
  providerTransactionId: string | null;
  url: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatedTransfer extends Transfer {
  transaction: TransferTransaction;
}

export const WebhookEvent = {
  CHARGE_CREATED: 'charge.created',
  CHARGE_UPDATED: 'charge.updated',
  CHARGE_PENDING: 'charge.pending',
  CHARGE_PAID: 'charge.paid',
  CHARGE_EXPIRED: 'charge.expired',
  CHARGE_REFUNDED: 'charge.refunded',
  CHARGE_PARTIALLY_REFUNDED: 'charge.partially_refunded',
  CHARGE_FAILED: 'charge.failed',
  CHARGE_IN_REVIEW: 'charge.in_review',
  CHARGE_CHARGEBACK: 'charge.chargeback',
  CUSTOMER_CREATED: 'customer.created',
  CUSTOMER_UPDATED: 'customer.updated',
  TRANSFER_CREATED: 'transfer.created',
  TRANSFER_UPDATED: 'transfer.updated',
  TRANSFER_PROCESSING: 'transfer.processing',
  TRANSFER_COMPLETED: 'transfer.completed',
  TRANSFER_FAILED: 'transfer.failed',
  DISPUTE_CREATED: 'dispute.created',
  DISPUTE_UPDATED: 'dispute.updated',
  DISPUTE_RESOLVED: 'dispute.resolved',
  REFUND_CREATED: 'refund.created',
  REFUND_UPDATED: 'refund.updated',
  REFUND_PROCESSING: 'refund.processing',
  REFUND_COMPLETED: 'refund.completed',
  REFUND_FAILED: 'refund.failed',
  BILL_PAYMENT_CREATED: 'bill_payment.created',
  BILL_PAYMENT_UPDATED: 'bill_payment.updated',
  BILL_PAYMENT_PAID: 'bill_payment.paid',
  BILL_PAYMENT_FAILED: 'bill_payment.failed',
  BILL_PAYMENT_CANCELED: 'bill_payment.canceled',
  BILL_PAYMENT_REVERSED: 'bill_payment.reversed',
  PAYMENT_CREATED: 'payment.created',
  PAYMENT_INCOMPLETE: 'payment.incomplete',
  PAYMENT_PENDING: 'payment.pending',
  PAYMENT_APPROVED: 'payment.approved',
  PAYMENT_REFUNDED: 'payment.refunded',
  PAYMENT_REFUSED: 'payment.refused',
  PAYMENT_FAILED: 'payment.failed',
  INVOICE_CREATED: 'invoice.created',
  INVOICE_OPENED: 'invoice.opened',
  INVOICE_PAID: 'invoice.paid',
  INVOICE_VOIDED: 'invoice.voided',
  INVOICE_UNCOLLECTIBLE: 'invoice.uncollectible',
  INVOICE_PAYMENT_FAILED: 'invoice.payment_failed',
  INVOICE_UPDATED: 'invoice.updated',
  INVOICE_DRAFTED: 'invoice.drafted',
  SUBSCRIPTION_CREATED: 'subscription.created',
  SUBSCRIPTION_ACTIVE: 'subscription.active',
  SUBSCRIPTION_CANCELED: 'subscription.canceled',
  SUBSCRIPTION_PAST_DUE: 'subscription.past_due',
  SUBSCRIPTION_TRIALING: 'subscription.trialing',
  /** Three days before a trial ends. */
  SUBSCRIPTION_TRIAL_ENDING: 'subscription.trial_ending',
  SUBSCRIPTION_INCOMPLETE: 'subscription.incomplete',
  SUBSCRIPTION_PAUSED: 'subscription.paused',
  SUBSCRIPTION_VOID: 'subscription.void',
  SUBSCRIPTION_ENDED: 'subscription.ended',
  SUBSCRIPTION_UPDATED: 'subscription.updated',
  CHECKOUT_SESSION_CREATED: 'checkout-session.created',
  CHECKOUT_SESSION_OPENED: 'checkout-session.opened',
  CHECKOUT_SESSION_UPDATED: 'checkout-session.updated',
  CHECKOUT_SESSION_COMPLETED: 'checkout-session.completed',
  CHECKOUT_SESSION_EXPIRED: 'checkout-session.expired',
  PORTAL_SESSION_CREATED: 'portal.session.created',
  PRODUCT_CREATED: 'product.created',
  PRODUCT_UPDATED: 'product.updated',
  PRICE_CREATED: 'price.created',
  PRICE_UPDATED: 'price.updated',
} as const;

export type WebhookEvent = (typeof WebhookEvent)[keyof typeof WebhookEvent];

/** An event a webhook can subscribe to, as `webhookEvents.list` returns it. */
export interface WebhookEventOption {
  value: WebhookEvent;
  /** Display name, in Portuguese. */
  label: string;
}

/** The JSON body of a delivery, sent with `X-Webhook-Id`, `X-Webhook-Event` and `X-Webhook-Signature` headers. */
export interface WebhookDeliveryPayload<T = Record<string, unknown>> {
  id: string;
  event: WebhookEvent;
  createdAt: string;
  /** The resource the event is about, in the same shape the API returns. Related entities appear as ids. */
  data: T;
  /** Only when the customer made the change in the billing portal, not you. */
  source?: { type: 'portal'; session: string };
}

export interface Webhook {
  id: string;
  description: string | null;
  active: boolean;
  url: string;
  headers: Record<string, string>;
  events: WebhookEvent[];
  /** The signing secret (`whsec_…`). Returned on every read. */
  secret: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWebhookParams {
  url: string;
  events: WebhookEvent[];
  description?: string | null;
  headers?: Record<string, string>;
  active?: boolean;
}

export interface UpdateWebhookParams {
  url?: string;
  events?: WebhookEvent[];
  description?: string | null;
  headers?: Record<string, string>;
  active?: boolean;
}

export type ListWebhooksParams = ListParams;

export interface WebhookLog {
  id: string;
  webhook: string;
  event: WebhookEvent;
  method: string;
  url: string;
  statusCode: number | null;
  /** Milliseconds the delivery took. */
  duration: number | null;
  request: string;
  response: string | null;
  retryCount: number;
  success: boolean;
  createdAt: string;
}

export type ApiKeyType = 'publishable' | 'secret';

export interface MeResource {
  account: string;
  type: ApiKeyType;
  permissions: string[];
}

export type LegalEntityType = 'individual' | 'company';
export type LegalEntityStatus = 'active' | 'inactive' | 'under_review' | 'rejected';
export type AccountStatus = 'pending' | 'active' | 'closed';
export type PersonMaritalStatus =
  | 'single'
  | 'married'
  | 'divorced'
  | 'widowed'
  | 'separated'
  | 'couple'
  | 'other'
  | 'unknown';
export type PersonGender = 'male' | 'female' | 'unknown';
export type PersonRole = 'partner' | 'administrator' | 'holder';
export type LegalEntityLegalNature = 'mei' | 'ltda' | 'sa';
export type LegalEntityBusinessActivity =
  | 'payment_gateway'
  | 'digital_products'
  | 'saas'
  | 'ecommerce'
  | 'professional_services'
  | 'health_wellness'
  | 'beauty'
  | 'education'
  | 'food_service'
  | 'retail'
  | 'events'
  | 'nonprofit'
  | 'other';
export type InterestResponsibility = 'merchant' | 'buyer';

export interface SubAccountAddress {
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
  zip: string;
}

export interface PaymentMethodConfigurationInstallmentParams {
  installmentNumber: number;
  brand?: CardBrand | null;
  mdrRateBasisPoints: number;
  mdrRateFixedAmount?: number;
  interestRateBasisPoints?: number;
  interestResponsibility?: InterestResponsibility;
  settlementDays?: number;
}

export interface PaymentMethodConfigurationParams {
  paymentMethodType: PaymentMethodType;
  installments: PaymentMethodConfigurationInstallmentParams[];
  name?: string;
  active?: boolean;
  settlementBusinessDays?: boolean;
  acceptInstallments?: boolean;
  maxInstallments?: number;
}

interface CreateSubAccountPersonFields {
  name: string;
  email: string;
  document: { type: 'cpf'; number: string };
  phone: Phone;
  /** ISO date. */
  birthDate: string;
  motherName: string;
  publicPerson: boolean;
  maritalStatus?: PersonMaritalStatus;
  gender?: PersonGender;
  address: SubAccountAddress;
}

export interface CreateSubAccountRepresentativeParams extends CreateSubAccountPersonFields {
  role: PersonRole;
  ownershipPercentage: number;
  isLegalRepresentative: boolean;
}

export interface CreateIndividualSubAccountParams extends CreateSubAccountPersonFields {
  type: 'individual';
  paymentMethodConfigurations?: PaymentMethodConfigurationParams[];
}

export interface CreateCompanySubAccountParams {
  type: 'company';
  activity: LegalEntityBusinessActivity;
  legalName: string;
  tradingName: string;
  legalNature: LegalEntityLegalNature;
  /** ISO date. */
  constitutionDate: string;
  email: string;
  document: { type: 'cnpj'; number: string };
  phone: Phone;
  url: string;
  statementDescriptor: string;
  monthlyIncome: number;
  address: SubAccountAddress;
  representatives: CreateSubAccountRepresentativeParams[];
  paymentMethodConfigurations?: PaymentMethodConfigurationParams[];
}

export type CreateSubAccountParams = CreateIndividualSubAccountParams | CreateCompanySubAccountParams;

export interface ListSubAccountsParams {
  /** @default 20 */
  limit?: number;
  /** @default 0 */
  offset?: number;
}

export interface SubAccountListResponse {
  data: SubAccount[];
  count: number;
  limit: number;
  offset: number;
}

export interface SubAccountLegalEntity {
  id: string;
  type: LegalEntityType;
  status: LegalEntityStatus;
  documentType: DocumentType;
  documentNumber: string;
  legalName: string;
  tradingName: string | null;
  email: string;
  phone: string;
}

export interface SubAccountBank {
  id: string;
  name: string;
  status: AccountStatus;
  bankCode: string;
  branch: string | null;
  number: string | null;
  digit: string | null;
}

export interface SubAccount {
  id: string;
  status: AccountStatus;
  legalEntity: SubAccountLegalEntity;
  account: SubAccountBank;
  createdAt: string;
  updatedAt: string;
}

export interface SubAccountApiKey {
  id: string;
  type: ApiKeyType;
  /** Plaintext on create and roll only. */
  secret: string;
  description: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethodConfigurationInstallment {
  installmentNumber: number;
  brand: CardBrand | null;
  mdrRateBasisPoints: number;
  mdrRateFixedAmount: number;
  interestRateBasisPoints: number;
  totalRateBasisPoints: number;
  interestResponsibility: InterestResponsibility;
  settlementDays: number;
}

export interface PaymentMethodConfiguration {
  paymentMethodType: PaymentMethodType;
  name: string;
  active: boolean;
  settlementBusinessDays: boolean;
  acceptInstallments: boolean;
  maxInstallments: number;
  installments: PaymentMethodConfigurationInstallment[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatedSubAccount extends SubAccount {
  apiKey: SubAccountApiKey;
  paymentMethodConfigurations: PaymentMethodConfiguration[];
}

export type AppType = 'integration' | 'custom';
export type AppProvider = 'meta' | 'spedy' | 'utmify' | 'trackup' | 'shopify';
export type AppAppliesTo = 'all' | 'specific';
export type AppScope = 'public' | 'private';

export interface App {
  id: string;
  type: AppType;
  provider: AppProvider;
  scope: AppScope;
  name: string;
  /** Secrets are masked. */
  config: Record<string, unknown>;
  active: boolean;
  appliesTo: AppAppliesTo;
  appliesToProducts: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppParams {
  name: string;
  type: 'integration';
  provider: AppProvider;
  config?: Record<string, unknown>;
  active?: boolean;
  appliesTo?: AppAppliesTo;
  appliesToProducts?: string[] | null;
}

export type UpdateAppParams = Partial<Omit<CreateAppParams, 'type'>>;
export type ListAppsParams = ListParams;

export interface AppLog {
  id: string;
  app: string;
  event: string;
  method: string;
  url: string;
  statusCode: number | null;
  duration: number | null;
  request: string;
  response: string | null;
  success: boolean;
  createdAt: string;
}

export type ListAppLogsParams = ListParams;

export interface CheckoutPublicApp {
  type: AppType;
  provider: AppProvider;
  /** Public keys only. No credentials. */
  config: Record<string, unknown>;
}

export interface CheckoutPublicAppsResponse {
  data: CheckoutPublicApp[];
}

export type ShopifyScriptVerificationStatus =
  | 'ok'
  | 'not_installed'
  | 'stale_src'
  | 'duplicated'
  | 'unreachable';

export interface VerifyAppScriptResult {
  status: ShopifyScriptVerificationStatus;
  installed: boolean;
  expectedSrc: string;
  found: Array<{ id: string; src: string }>;
  reachability: { ok: boolean; status: number | null; reason: string | null };
}

// ---------------------------------------------------------------------------
// Customer balance
// ---------------------------------------------------------------------------

export interface CustomerBalanceResource {
  customer: string;
  /** Cents. Negative: credit the customer has; positive: a debit added to the next invoice. */
  balance: number;
}

export type CustomerBalanceTransactionType =
  | 'adjustment'
  | 'applied_to_invoice'
  | 'unapplied_from_invoice';

export interface CustomerBalanceTransaction {
  id: string;
  type: CustomerBalanceTransactionType;
  /** Cents the balance moved by. Negative credits the customer. */
  amount: number;
  /** The customer's balance right after this transaction, in cents. */
  endingBalance: number;
  /** Set on `applied_to_invoice` and `unapplied_from_invoice`. */
  invoice: string | null;
  customer: string;
  description: string | null;
  createdAt: string;
}

export interface CreateCustomerBalanceTransactionParams {
  /** Cents, non-zero. Negative credits the customer; positive records a debit. */
  amount: number;
  /** 1 to 350 characters. */
  description?: string;
}

export type ListCustomerBalanceTransactionsParams = ListParams;

// ---------------------------------------------------------------------------
// Account balance, statement and receivables
// ---------------------------------------------------------------------------

export interface BalanceResource {
  /** Cents available to transfer, pay bills and refund Pix. */
  available: number;
  /** Cents blocked, for example by a dispute. */
  blocked: number;
  /** Card receivables released today or later, in cents. An estimate, not part of `available`. */
  upcoming: number;
}

export interface AccountTransactionCategory {
  id: string;
  name: string;
  color: string;
  deletedAt: string | null;
}

/** An entry of the account statement (`/transactions`). */
export interface AccountTransaction {
  id: string;
  entryType: 'credit' | 'debit';
  /** Cents, always positive; the direction is `entryType`. */
  amount: number;
  description: string | null;
  endToEndId: string | null;
  /** When the amount counts toward the balance. */
  availableAt: string;
  source: { type: TransactionSourceType; id: string };
  createdAt: string;
  category: AccountTransactionCategory | null;
  /** Set on transfer entries (`transfer`, `ted_in`) when the bank sends the name. */
  counterparty: { name: string } | null;
}

export interface ListAccountTransactionsParams {
  /** @default 1 */
  page?: number;
  /** 1 to 50. @default 10 */
  limit?: number;
  /** ISO 8601 date or date-time. A bare date is midnight UTC. */
  startDate?: string;
  /** ISO 8601 date or date-time, inclusive. */
  endDate?: string;
  type?: 'credit' | 'debit';
  /** One or more source types, sent comma-separated. */
  sourceType?: TransactionSourceType | TransactionSourceType[];
  /** Category id. */
  category?: string;
}

export interface ReceivableScheduleParams {
  /** `YYYY-MM-DD` (Brasília), today or later. Defaults to today. */
  startDate?: string;
  /** `YYYY-MM-DD`, inclusive. Defaults to 30 days from `startDate`; the period spans at most 90. */
  endDate?: string;
}

export interface ReceivableScheduleDay {
  /** `YYYY-MM-DD`. */
  date: string;
  /** Cents released on that day. */
  amount: number;
}

export interface ReceivableSchedule {
  data: ReceivableScheduleDay[];
  count: number;
  /** Only when `startDate` or `endDate` is given. */
  total?: number;
}

// ---------------------------------------------------------------------------
// Charge simulation
// ---------------------------------------------------------------------------

export interface SimulateChargeParams {
  /** Cents, greater than zero: the list price, without installment interest. */
  amount: number;
}

export interface ChargeSimulationAmounts {
  /** What the payer pays: `amount` plus the interest they bear. */
  total: number;
  mdr: number;
  interest: number;
  /** What the account receives. */
  net: number;
  /** Days until the amount is available (not cents). */
  settlementDays: number;
}

export interface ChargeSimulationInstallment extends ChargeSimulationAmounts {
  number: number;
  /** The first installment, which absorbs the cents left over by the division. */
  installmentAmount: number;
}

export type ChargeSimulationMethod =
  | ({ type: 'pix' | 'boleto'; configurationSource: 'account' | 'default' } & ChargeSimulationAmounts)
  | {
      type: 'card';
      configurationSource: 'account' | 'default';
      installments: ChargeSimulationInstallment[];
    };

export interface ChargeSimulation {
  amount: number;
  currency: 'brl';
  /** One per method the account can charge for this amount, in the order pix, card, boleto. */
  methods: ChargeSimulationMethod[];
}

// ---------------------------------------------------------------------------
// Disputes
// ---------------------------------------------------------------------------

export type DisputeType = 'med' | 'infraction';
export type DisputeDirection = 'incoming' | 'outgoing';
export type DisputeStatus = 'needs_response' | 'response_submitted' | 'under_review' | 'won' | 'lost';
export type DisputeReason =
  | 'scam'
  | 'fraudulent_access'
  | 'other'
  | 'coercion'
  | 'unknown'
  | 'account_takeover'
  | 'fraudulent'
  | 'product_not_received'
  | 'product_unacceptable'
  | 'duplicate'
  | 'subscription_canceled';

export interface Dispute {
  id: string;
  type: DisputeType;
  direction: DisputeDirection;
  status: DisputeStatus;
  reason: DisputeReason;
  description: string;
  endToEndId: string;
  /** The disputed charge, when the Pix belongs to one. */
  charge: string | null;
  /** The disputed transfer, when the Pix belongs to one. */
  transfer: string | null;
  protocolId: string | null;
  amount: number;
  counterparty: { name: string | null; taxNumber: string | null };
  responseDeadline: string | null;
  evidenceDeadlineAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Whether evidence can still be sent from the dashboard. Not in webhook payloads. */
  acceptsEvidence: boolean;
  /** Whether the account can still withdraw it from the dashboard. Not in webhook payloads. */
  cancelable: boolean;
  evidenceSubmittedAt: string | null;
  lastSyncedAt: string | null;
}

export interface ListDisputesParams extends ListParams {
  status?: DisputeStatus;
  type?: DisputeType;
  direction?: DisputeDirection;
  /** Charge id. */
  charge?: string;
  /** Transfer id. */
  transfer?: string;
}

// ---------------------------------------------------------------------------
// Bills and bill payments
// ---------------------------------------------------------------------------

export type BillType = 'boleto' | 'utility';
export type BillStatus = 'open' | 'canceled';
export type BillSource = 'api' | 'manual';
export type BillPaymentStatus =
  | 'pending'
  | 'scheduled'
  | 'awaiting_funds'
  | 'paid'
  | 'failed'
  | 'canceled'
  | 'reversed';

export interface BillPayment {
  id: string;
  bill: string;
  status: BillPaymentStatus;
  amount: number;
  /** `YYYY-MM-DD`. */
  scheduledFor: string;
  paidAt: string | null;
  /** Dashboard receipt (needs a user session). With an API key, use `billPayments.receipt`. */
  receiptUrl: string | null;
  /** The bank's raw return code; may be `null` even when `failed`. */
  failureCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Bill {
  id: string;
  type: BillType;
  status: BillStatus;
  source: BillSource;
  /** Normalized 44-digit barcode. */
  barcode: string | null;
  amount: number;
  /** `YYYY-MM-DD`. */
  dueDate: string | null;
  beneficiaryName: string | null;
  beneficiaryTaxNumber: string | null;
  description: string | null;
  /** The current payment's id, or the payment with `includes: 'payment'`. */
  payment: string | BillPayment | null;
  createdAt: string;
  updatedAt: string;
}

export interface BillLookupParams {
  /** Barcode or typeable line, with or without dots and spaces. */
  barcode: string;
}

export interface BillLookup {
  type: BillType;
  barcode: string;
  /** Today's amount, in cents. */
  amount: number;
  dueDate: string | null;
  beneficiaryName: string | null;
  beneficiaryTaxNumber: string | null;
}

export interface CreateBillParams {
  barcode: string;
  /** Up to 140 characters. */
  description?: string;
}

export interface BillIncludesParams {
  includes?: 'payment';
}

export interface ListBillsParams extends ListParams, BillIncludesParams {
  status?: BillStatus;
  type?: BillType;
}

export interface PayBillParams {
  /** The amount the user confirmed, in cents. A different amount today is a 409 `BILL_AMOUNT_CHANGED`. */
  expectedAmount: number;
  /** `YYYY-MM-DD`. Defaults to the first possible day. */
  paymentDate?: string;
}

export interface PayBillOptions {
  /** Required. Sent as the `Idempotency-Key` header (1 to 255 characters). */
  idempotencyKey: string;
}

export interface ListBillPaymentsParams extends ListParams {
  /** Bill id. */
  bill?: string;
  status?: BillPaymentStatus;
  /** ISO 8601 date or date-time. */
  startDate?: string;
  /** ISO 8601 date or date-time, inclusive. */
  endDate?: string;
}

// Refunds

/**
 * `pending`: reserved against the charge. `processing`: accepted by the provider.
 * `completed`: the money went back to the payer. `failed`: rejected; the reserved amount is released.
 */
export type RefundStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Refund {
  id: string;
  chargeId: string | null;
  status: RefundStatus;
  /** Cents. */
  amount: number;
  customerMessage: string | null;
  /** Pix only. */
  transferId: string | null;
  /** Pix only, once the provider accepts the refund. */
  endToEndId: string | null;
  receiptUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRefundParams {
  /**
   * Cents, greater than zero. Pix takes several partial refunds up to the charge amount, debited
   * from the available balance. A card takes one refund, partial only 24 hours after payment.
   */
  amount: number;
  /** Message forwarded to the payer, 1 to 140 characters. */
  customerMessage?: string;
}

export interface UpagError {
  message: string;
  code: string;
  statusCode?: number;
  errors?: Record<string, any> | null;
  /** Structured context, such as the fields that failed validation. */
  details?: unknown;
  /** Guidance from the API: a stable `errorCode` and the `action` to take. */
  meta?: Record<string, any> | null;
}
