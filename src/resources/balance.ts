import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { BalanceResource } from '../types';

/** The account balance, in cents. */
export class Balance extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/balance');
  }

  async retrieve(): Promise<BalanceResource> {
    return this.http.get<BalanceResource>(this.basePath);
  }
}
