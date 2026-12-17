import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { idempotencyHeaders } from '../utils/idempotency';
import {
  Bill,
  BillIncludesParams,
  BillLookup,
  BillLookupParams,
  BillPayment,
  CreateBillParams,
  ListBillsParams,
  ListResponse,
  PayBillOptions,
  PayBillParams,
} from '../types';

/** Bills to pay (boletos and utility bills). The feature must be enabled for the account. */
export class Bills extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/bills');
  }

  /** Reads amount, due date and beneficiary from the bank. Stores nothing. */
  async lookup(params: BillLookupParams): Promise<BillLookup> {
    return this.http.post<BillLookup>(`${this.basePath}/lookup`, params);
  }

  async create(params: CreateBillParams): Promise<Bill> {
    return this.http.post<Bill>(this.basePath, params);
  }

  async retrieve(id: string, params?: BillIncludesParams): Promise<Bill> {
    return this.http.get<Bill>(`${this.buildUrl(id)}${this.buildQueryString(params)}`);
  }

  async list(params?: ListBillsParams): Promise<ListResponse<Bill>> {
    return this.http.get<ListResponse<Bill>>(`${this.basePath}${this.buildQueryString(params)}`);
  }

  /** Cancels an open bill with no payment in progress or paid. */
  async cancel(id: string): Promise<Bill> {
    return this.http.post<Bill>(`${this.basePath}/${id}/cancel`);
  }

  /**
   * Pays the bill from the account balance. `idempotencyKey` is required: a retry with the
   * same key returns the original payment instead of paying again.
   */
  async pay(id: string, params: PayBillParams, options: PayBillOptions): Promise<BillPayment> {
    return this.http.post<BillPayment>(
      `${this.basePath}/${id}/payments`,
      params,
      idempotencyHeaders(options)
    );
  }
}
