import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { ChargeSimulation, SimulateChargeParams } from '../types';

export class Simulate extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/simulate');
  }

  /** Fees, interest and net per payment method for an amount. Creates nothing. */
  async charge(params: SimulateChargeParams): Promise<ChargeSimulation> {
    return this.http.post<ChargeSimulation>(`${this.basePath}/charge`, params);
  }
}
