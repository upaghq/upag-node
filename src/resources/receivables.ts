import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { ReceivableSchedule, ReceivableScheduleParams } from '../types';

export class Receivables extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/receivables');
  }

  /**
   * What the account receives from card charges, per day, from today on. With `startDate` or
   * `endDate`, every day of the period (zeros included) and its `total`.
   */
  async schedule(params?: ReceivableScheduleParams): Promise<ReceivableSchedule> {
    return this.http.get<ReceivableSchedule>(
      `${this.basePath}/schedule${this.buildQueryString(params)}`
    );
  }
}
