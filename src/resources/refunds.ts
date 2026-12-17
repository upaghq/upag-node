import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { idempotencyHeaders } from '../utils/idempotency';
import { CreateRefundParams, IdempotentRequestOptions, ListParams, ListResponse, Refund } from '../types';

/** Refunds of one charge, under `/charges/:chargeId/refunds`. */
export class ChargeRefunds extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/charges');
  }

  /**
   * Refund a paid charge, fully or partially. A retry with the same `idempotencyKey` returns the
   * original refund instead of returning the money again; the same key with another body is a
   * `422 REFUND_IDEMPOTENCY_KEY_REUSED`.
   */
  async create(
    chargeId: string,
    params: CreateRefundParams,
    options: IdempotentRequestOptions = {}
  ): Promise<Refund> {
    return this.http.post<Refund>(`${this.basePath}/${chargeId}/refunds`, params, idempotencyHeaders(options));
  }

  /** The charge's refunds, newest first. */
  async list(chargeId: string, params?: ListParams): Promise<ListResponse<Refund>> {
    return this.http.get<ListResponse<Refund>>(
      `${this.basePath}/${chargeId}/refunds${this.buildQueryString(params)}`
    );
  }

  async retrieve(chargeId: string, refundId: string): Promise<Refund> {
    return this.http.get<Refund>(`${this.basePath}/${chargeId}/refunds/${refundId}`);
  }
}

/** The account's refunds across charges. */
export class Refunds extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/refunds');
  }

  /** Newest first. */
  async list(params?: ListParams): Promise<ListResponse<Refund>> {
    return this.http.get<ListResponse<Refund>>(`${this.basePath}${this.buildQueryString(params)}`);
  }

  async retrieve(id: string): Promise<Refund> {
    return this.http.get<Refund>(this.buildUrl(id));
  }
}
