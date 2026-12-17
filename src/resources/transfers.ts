import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import { idempotencyHeaders } from '../utils/idempotency';
import {
  Transfer,
  CreatedTransfer,
  TransferLookup,
  TransferLookupParams,
  CreateTransferParams,
  IdempotentRequestOptions,
  ListTransfersParams,
  ReceiptFormat,
  ListResponse,
} from '../types';

export class Transfers extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/transfers');
  }

  async lookup(params: TransferLookupParams): Promise<TransferLookup> {
    return this.http.post<TransferLookup>(`${this.basePath}/lookup`, params);
  }

  /**
   * Sends a Pix. Pass `idempotencyKey` to retry safely: the same key and body return the
   * original transfer instead of sending the money again.
   */
  async create(
    params: CreateTransferParams,
    options: IdempotentRequestOptions = {}
  ): Promise<CreatedTransfer> {
    return this.http.post<CreatedTransfer>(this.basePath, params, idempotencyHeaders(options));
  }

  async retrieve(id: string): Promise<Transfer> {
    return this.http.get<Transfer>(this.buildUrl(id));
  }

  async list(params?: ListTransfersParams): Promise<ListResponse<Transfer>> {
    return this.http.get<ListResponse<Transfer>>(`${this.basePath}${this.buildQueryString(params)}`);
  }

  /** Receipt HTML. `format` is `image` by default; `pdf` opens the print dialog. */
  async receipt(id: string, params?: { format?: ReceiptFormat }): Promise<string> {
    return this.http.get<string>(`${this.basePath}/${id}/receipt${this.buildQueryString(params)}`);
  }
}
