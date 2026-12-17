import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { AccountTransaction, ListAccountTransactionsParams, ListResponse } from '../types';

/** The account statement: every credit and debit on the balance. */
export class Transactions extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/transactions');
  }

  /** Newest first. `limit` defaults to 10, at most 50. */
  async list(params?: ListAccountTransactionsParams): Promise<ListResponse<AccountTransaction>> {
    const { sourceType, ...rest } = params ?? {};
    const query = {
      ...rest,
      sourceType: Array.isArray(sourceType) ? sourceType.join(',') : sourceType,
    };
    return this.http.get<ListResponse<AccountTransaction>>(
      `${this.basePath}${this.buildQueryString(query)}`
    );
  }

  async retrieve(id: string): Promise<AccountTransaction> {
    return this.http.get<AccountTransaction>(this.buildUrl(id));
  }
}
