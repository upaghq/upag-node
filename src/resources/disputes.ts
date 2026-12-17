import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { Dispute, ListDisputesParams, ListResponse } from '../types';

/** Pix disputes (MED and infraction reports). Read only: answering stays on the dashboard. */
export class Disputes extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/disputes');
  }

  /** The account's disputes, newest first. `charge` or `transfer` narrows to one payment's. */
  async list(params?: ListDisputesParams): Promise<ListResponse<Dispute>> {
    return this.http.get<ListResponse<Dispute>>(`${this.basePath}${this.buildQueryString(params)}`);
  }

  async retrieve(id: string): Promise<Dispute> {
    return this.http.get<Dispute>(this.buildUrl(id));
  }
}
