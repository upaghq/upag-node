import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { BillPayment, ListBillPaymentsParams, ListResponse, ReceiptFormat } from '../types';

export class BillPayments extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/bill-payments');
  }

  async list(params?: ListBillPaymentsParams): Promise<ListResponse<BillPayment>> {
    return this.http.get<ListResponse<BillPayment>>(
      `${this.basePath}${this.buildQueryString(params)}`
    );
  }

  async retrieve(id: string): Promise<BillPayment> {
    return this.http.get<BillPayment>(this.buildUrl(id));
  }

  /** Receipt HTML of a paid payment. `format` is `image` by default; `pdf` opens the print dialog. */
  async receipt(id: string, params?: { format?: ReceiptFormat }): Promise<string> {
    return this.http.get<string>(`${this.basePath}/${id}/receipt${this.buildQueryString(params)}`);
  }

  /** Cancels a scheduled payment before its day; the debit returns to the balance. */
  async cancel(id: string): Promise<BillPayment> {
    return this.http.post<BillPayment>(`${this.basePath}/${id}/cancel`);
  }
}
