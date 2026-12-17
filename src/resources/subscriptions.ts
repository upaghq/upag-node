import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import {
  Subscription,
  CreateSubscriptionParams,
  UpdateSubscriptionParams,
  CancelSubscriptionParams,
  ListSubscriptionsParams,
  ListResponse,
  SubscriptionItem,
  CreateSubscriptionItemParams,
  UpdateSubscriptionItemParams,
  DeleteSubscriptionItemParams,
  SubscriptionScheduledChange,
  SubscriptionDiscount,
  ApplySubscriptionDiscountParams,
  Proration,
  ProrationParams,
} from '../types';

export class Subscriptions extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/subscriptions');
  }

  async create(params: CreateSubscriptionParams): Promise<Subscription> {
    return this.http.post<Subscription>(this.basePath, params);
  }

  async retrieve(id: string): Promise<Subscription> {
    return this.http.get<Subscription>(this.buildUrl(id));
  }

  async update(id: string, params: UpdateSubscriptionParams): Promise<Subscription> {
    return this.http.patch<Subscription>(this.buildUrl(id), params);
  }

  async cancel(id: string, params?: CancelSubscriptionParams): Promise<Subscription> {
    return this.http.post<Subscription>(`${this.basePath}/${id}/cancel`, params);
  }

  async list(params?: ListSubscriptionsParams): Promise<ListResponse<Subscription>> {
    return this.http.get<ListResponse<Subscription>>(
      `${this.basePath}${this.buildQueryString(params)}`
    );
  }

  async createItem(
    subscriptionId: string,
    params: CreateSubscriptionItemParams
  ): Promise<SubscriptionItem | SubscriptionScheduledChange> {
    return this.http.post(`${this.basePath}/${subscriptionId}/items`, params);
  }

  async updateItem(
    subscriptionId: string,
    itemId: string,
    params: UpdateSubscriptionItemParams
  ): Promise<SubscriptionItem | SubscriptionScheduledChange> {
    return this.http.patch(`${this.basePath}/${subscriptionId}/items/${itemId}`, params);
  }

  /**
   * Remove an item. Resolves with the scheduled change when `applyAt` is `period_end`,
   * and with `undefined` when the removal was applied now.
   */
  async deleteItem(
    subscriptionId: string,
    itemId: string,
    params?: DeleteSubscriptionItemParams
  ): Promise<SubscriptionScheduledChange | undefined> {
    const change = await this.http.delete<SubscriptionScheduledChange | ''>(
      `${this.basePath}/${subscriptionId}/items/${itemId}${this.buildQueryString(params)}`
    );
    return change ? change : undefined;
  }

  async listScheduledChanges(
    subscriptionId: string
  ): Promise<ListResponse<SubscriptionScheduledChange>> {
    return this.http.get<ListResponse<SubscriptionScheduledChange>>(
      `${this.basePath}/${subscriptionId}/scheduled-changes`
    );
  }

  async deleteScheduledChange(subscriptionId: string, changeId: string): Promise<void> {
    await this.http.delete(`${this.basePath}/${subscriptionId}/scheduled-changes/${changeId}`);
  }

  /** Previews the proration of a change of items. Changes nothing. */
  async proration(subscriptionId: string, params: ProrationParams): Promise<Proration> {
    return this.http.post<Proration>(`${this.basePath}/${subscriptionId}/proration`, params);
  }

  /**
   * Applies a coupon (code or id) to the next invoices, replacing the current discount.
   * Needs subscription discounts enabled for the account (`403 feature_flag_disabled` otherwise).
   */
  async applyDiscount(
    subscriptionId: string,
    params: ApplySubscriptionDiscountParams
  ): Promise<SubscriptionDiscount> {
    return this.http.post<SubscriptionDiscount>(`${this.basePath}/${subscriptionId}/discounts`, params);
  }

  /** The subscription's discount, as a list of at most one. */
  async listDiscounts(subscriptionId: string): Promise<ListResponse<SubscriptionDiscount>> {
    return this.http.get<ListResponse<SubscriptionDiscount>>(
      `${this.basePath}/${subscriptionId}/discounts`
    );
  }

  /** Removes the discount from the next invoices. */
  async deleteDiscount(subscriptionId: string, discountId: string): Promise<void> {
    await this.http.delete(`${this.basePath}/${subscriptionId}/discounts/${discountId}`);
  }
}
