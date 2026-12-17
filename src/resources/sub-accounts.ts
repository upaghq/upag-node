import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import {
  CreatedSubAccount,
  CreateSubAccountParams,
  ListSubAccountsParams,
  SubAccount,
  SubAccountApiKey,
  SubAccountListResponse,
} from '../types';

/** Sub-accounts of the key's account. The key needs the sub-account permissions. */
export class SubAccounts extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/sub-accounts');
  }

  /** Creates the sub-account and its API key. `apiKey.secret` is returned only here. */
  async create(params: CreateSubAccountParams): Promise<CreatedSubAccount> {
    return this.http.post<CreatedSubAccount>(this.basePath, params);
  }

  /** Paginated with `limit` (default 20, max 100) and `offset`. */
  async list(params?: ListSubAccountsParams): Promise<SubAccountListResponse> {
    return this.http.get<SubAccountListResponse>(`${this.basePath}${this.buildQueryString(params)}`);
  }

  async retrieve(id: string): Promise<SubAccount> {
    return this.http.get<SubAccount>(this.buildUrl(id));
  }

  /** Revokes the sub-account's key and returns a new one, with its `secret`. */
  async rollApiKey(id: string): Promise<SubAccountApiKey> {
    return this.http.post<SubAccountApiKey>(`${this.basePath}/${id}/api-key/roll`);
  }
}
