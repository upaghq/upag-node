# Changelog

All notable changes to `upag-node` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- **Breaking (types)**: `InvoiceItem.product` and `InvoiceItem.price` are `string | null`, and `CheckoutSessionItem.price` is `string | null`. Lines sold through a fixed amount payment link have no catalog price; `invoice.*` webhook payloads carry the same nulls. `CheckoutSessionItem` gains `name` and `amount`, set only when `price` is `null`.
- **Breaking**: the minimum Node.js version is 22 (`engines.node` is now `>=22.0.0`). Node 16, 18 and 20 are out of support.
- **Breaking**: charging a card (`charges.create`, invoice pay, subscriptions) with a card bound to another customer is a `409 card_already_attached`, and a deleted card is a `404`. A card with no customer is still accepted and is attached to the payer once the charge is paid.
- **Breaking**: cards are scoped to their customer. `upag.cards` keeps only `create`; `cards.list`, `cards.retrieve` and `cards.remove` are gone, along with the `customer` filter of `ListCardsParams`.

- **Breaking (types)**: `Transfer.pixKey`, `Transfer.pixKeyType` and `Transfer.endToEndId` are optional (absent on a TED), and `TransferParty.taxNumber` (`string | null`) and `TransferParty.bankName` are optional (a card settlement's `from` carries only the acquirer's name).
- `upag.transfers.create(params, { idempotencyKey })` sends the `Idempotency-Key` header.

### Added
- Refunds. `upag.charges.refunds` (`create`, `list`, `retrieve`) over `/charges/:chargeId/refunds` and `upag.refunds` (`list`, `retrieve`) over `/refunds`. `charges.refunds.create(chargeId, { amount, customerMessage }, { idempotencyKey })`: a retry with the same key returns the original refund, and the same key with another body is a `422 REFUND_IDEMPOTENCY_KEY_REUSED`. Pix takes several partial refunds up to the charge amount, debited from the available balance; a card takes one refund, partial only 24 hours after payment. A refund goes `pending` → `processing` → `completed` or `failed`, with the `refund.*` webhook events.
- `upag.balance.retrieve()` over `GET /balance`: `available`, `blocked` and `upcoming`, in cents.
- `upag.transactions` (`list`, `retrieve`) over `/transactions`, the account statement. `list` filters by `startDate`, `endDate`, `type`, `category` and `sourceType`, which takes one type or an array.
- `upag.receivables.schedule({ startDate, endDate })` over `GET /receivables/schedule`: card receivables per settlement day.
- `upag.simulate.charge(params)` over `POST /simulate/charge`: the fees and net amount per method and installment, before charging.
- `upag.disputes` (`list`, `retrieve`) over `/disputes`: MED requests and card chargebacks, filterable by `charge`, `type` and `status`.
- `upag.bills` (`lookup`, `create`, `list`, `retrieve`, `cancel`, `pay`) over `/bills`, and `upag.billPayments` (`list`, `retrieve`, `cancel`, `receipt`) over `/bill-payments`. `bills.pay(id, { expectedAmount }, { idempotencyKey })` requires the key.
- `upag.subAccounts` (`create`, `list`, `retrieve`, `rollApiKey`) over `/sub-accounts`.
- `upag.apps` (`create`, `list`, `retrieve`, `update`, `delete`, `install`, `uninstall`, `verifyScript`) over `/apps`, and `upag.apps.logs` (`list`, `retrieve`) over `/apps/:id/logs`.
- `upag.checkoutSessions.listApps(id)` over `GET /checkout/sessions/:id/apps`.
- `upag.customers.balance.retrieve(customerId)` and `upag.customers.balanceTransactions` (`create`, `list`, `retrieve`) over `/customers/:id/balance` and `/customers/:id/balance-transactions`.
- `upag.subscriptions.proration(id, { items })` previews a plan change, and `applyDiscount`, `listDiscounts` and `deleteDiscount` manage coupons on `/subscriptions/:id/discounts`.
- `Subscription` gains `maxCycles`, `currentCycle` and `discount`; `subscriptions.create` / `update` take `maxCycles`.
- `Invoice` gains `billingReason`, `hostedUrl` and `adjustments` (customer balance applied when it opened).
- `Charge` gains `refundedAmount` and `refunded`.
- `TransferType` adds `bank_transfer` and `card_settlement`, `Transfer` gains `method` (`pix` or `ted`), and `TransactionSourceType` adds `bill_payment` and `bill_payment_reversal`.
- Billing portal. `upag.billingPortal.configurations` (`create`, `retrieve`, `update`, `list`) over `/billing-portal/configurations` and `upag.billingPortal.sessions.create` over `/billing-portal/sessions`, which returns the portal `url` once. Secret key only, with the `billing_portal.read` / `billing_portal.write` permissions; the account needs the portal enabled.
- `upag.portal` (`me`, `attachCard`, `updatePaymentMethod`, `previewSubscriptionUpdate`, `updateSubscription`) over `/portal`, the customer side of the portal. Build the client with the session token as `apiKey` and pass `baseURL` for the sandbox. `updateSubscription` takes `{ idempotencyKey }`.
- `WebhookEvent` gains `portal.session.created`, and `WebhookDeliveryPayload` gains `source` (`{ type: 'portal', session }`), set on `subscription.updated` when the customer made the change in the portal.
- `upag.files` (`create`, `retrieve`, `list`) over `/files`. `create` uploads a `Blob`/`Buffer` as multipart, or, given a `url`, has the API download the file (public https only, up to 5 MB; secret key only). `list` filters by `purpose`. SVG is accepted, sanitized, for `checkout_asset`. Uploads use the global `FormData` and `Blob`, so they need Node 18+.
- `upag.webhookEvents.list()` over `GET /webhook-events`: every event a webhook can subscribe to, as `{ value, label }`. Needs `webhook.read`.
- `WebhookEvent` lists the events the API already sends and the SDK was missing: `bill_payment.created`, `bill_payment.updated`, `bill_payment.paid`, `bill_payment.failed`, `bill_payment.canceled`, `bill_payment.reversed` and `subscription.ended`.
- Fixed amount payment links. `paymentLinks.create({ type: 'fixed_amount', name, amount })` charges `amount` (cents, BRL, at least 500) with no product, price, items, bumps, trial or coupon. `PaymentLink.type` is `product` or `fixed_amount`; `paymentLinks.update` takes `amount` on a fixed amount link; `paymentLinks.list` filters by `type`.
- `upag.customers.cards` (`list`, `retrieve`, `attach`, `delete`) over `/customers/:customerId/cards`. `attach(customerId, { card })` is idempotent for the same customer and answers `409 card_already_attached` for another customer's card. `delete` soft-deletes an active card of the customer (404 for any other); the card is no longer listed, retrievable or chargeable. The customer's default card is a `409 card_is_default`: change or clear the default first. A subscription that pays with it stops charging it at the next renewal.
- `cards.create` accepts `customer` (a customer UUID) to attach the card on creation. A publishable key ignores it.
- `charges.list` accepts `customer` (a customer UUID) to list only that customer's charges. An unknown customer returns an empty list.
- Boleto: `'boleto'` joins `PaymentMethodType` and `ChargeType`, `Charge.boleto` carries `barcode`, `digitableLine`, `pdfUrl` and `dueDate`, and `checkoutSessions.confirm` accepts `charge: { method: 'boleto' }`. The customer needs a full address and phone. A subscription paid by boleto gets a new boleto every cycle, which the customer pays manually; `paymentMethod: 'boleto'` is accepted on subscriptions.
- Trial on payment links and checkout sessions. `paymentLinks.create` / `update` and `checkoutSessions.create` take `subscriptionData: { trial: { interval, intervalCount }, trialSettings: { endBehavior: { missingPaymentMethod } } }` (`interval` is `day`, `week` or `month`, up to 730 days; `missingPaymentMethod` is `create_invoice` by default or `cancel`) and `paymentMethodCollection` (`always` by default, or `if_required`). A session also takes an absolute `subscriptionData.trialEnd` (at least 48 hours ahead) instead of `trial`. Links and sessions return the same fields; a session also returns `subscription` once one is created. Needs a recurring item.
- `checkoutSessions.confirm` accepts `paymentMethod: { type: 'card', card }` instead of `charge` when nothing is due today. It keeps the card for the first charge after the trial. Under `paymentMethodCollection: 'if_required'` the body may carry neither. No charge and no invoice are created.
- `Subscription.trialEndBehavior`, the `missing_payment_method` cancellation reason (set by Upag, not accepted on cancel) and the `subscription.trial_ending` webhook event, sent three days before a trial ends.
- `upag.webhooks.validateSignature(payload, signature, secret)` to verify inbound deliveries against the webhook signing secret
- `charges.create(params, { idempotencyKey })` sends the `Idempotency-Key` header. The API does not enforce it on charges yet; reconcile through `meta` before retrying.
- `userAgent` option on `new Upag({ ... })`, appended to the `User-Agent` header so an integration (for example the Upag MCP server) can be told apart in the API request log.

### Fixed
- `checkoutSessions.confirm` sends `charge`, the field the API reads. The type and README said `payment`.

## [2.0.0] - 2026-10-06

### Added
- `upag.cards` (`create`, `list`, `retrieve`, `remove`) with `Idempotency-Key` on create
- `upag.threeDSecure` (`createSession`, `retrieveSession`) with `Idempotency-Key` on create
- `upag.charges` (`create`, `retrieve`, `list`) for Pix and card charges
- `upag.paymentLinks` (CRUD plus items and bumps)
- `upag.checkoutLayouts` (CRUD)
- `upag.coupons` (CRUD)
- `upag.transfers` (`lookup`, `create`, `retrieve`, `list`, `receipt`)
- `upag.webhooks.logs` (`list`, `retrieve`, `reprocess`)
- `upag.me.retrieve()` for key introspection
- Checkout session `confirm`, `applyCoupon`, `removeCoupon`, and `delete`
- Invoice `pay` accepts `{ method: 'pix' | 'card' }`

### Changed
- **Breaking**: one host for every resource. `sk_test_` → `https://api.upag.dev/v1`, otherwise `https://api.upag.io/v1`. `baseURL` still overrides it. The billing host is gone.
- **Breaking**: paths are flat (`/customers`, `/invoices`, `/checkout/sessions`). There is no `/billing` prefix.
- **Breaking**: list envelope is `{ data, count }`. `hasMore` is gone.
- **Breaking**: customers use `document`, nested `phone`, and `address` (`zip`, not `zipCode` / `taxId` / `line1`).
- **Breaking**: updates are `PATCH`. Subscription cancel is `POST /subscriptions/:id/cancel` with `{ atPeriodEnd, reason }`.
- **Breaking**: entity refs on the wire drop the `Id` suffix (`customer`, `price`, `card`, `account`, `threeDSecureSession`, `webhook`, `checkoutLayout`, `product`, `beneficiary`, `beneficiaryAccount`).
- **Breaking**: timestamps are ISO strings. Amounts are integer cents.
- **Breaking**: `UpagError` is `{ message, code, statusCode, details, meta }`. There is no `type`.
- Checkout session create with a secret key does not return `clientSecret`.

### Removed
- **Breaking**: `upag.payments` and `upag.paymentMethods`. Use `charges` and `cards`.
- **Breaking**: `environment` option. The host follows the key.

## [1.0.0] - 2025-01-XX

### Added
- Initial release of upag-node SDK
- Customer, payment method, and payment resources against the billing API

[2.0.0]: https://github.com/upaghq/upag-node/releases/tag/v2.0.0
[1.0.0]: https://github.com/upaghq/upag-node/releases/tag/v1.0.0
