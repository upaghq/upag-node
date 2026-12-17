import { BaseResource } from './base-resource';
import { HttpClient } from '../utils/http-client';
import {
  App,
  AppLog,
  CreateAppParams,
  ListAppLogsParams,
  ListAppsParams,
  ListResponse,
  UpdateAppParams,
  VerifyAppScriptResult,
} from '../types';

/** Delivery logs of an app (`/apps/:appId/logs`). */
export class AppLogs extends BaseResource {
  constructor(http: HttpClient) {
    super(http, '/apps');
  }

  async list(appId: string, params?: ListAppLogsParams): Promise<ListResponse<AppLog>> {
    return this.http.get<ListResponse<AppLog>>(
      `${this.basePath}/${appId}/logs${this.buildQueryString(params)}`
    );
  }

  async retrieve(appId: string, logId: string): Promise<AppLog> {
    return this.http.get<AppLog>(`${this.basePath}/${appId}/logs/${logId}`);
  }
}

export class Apps extends BaseResource {
  public readonly logs: AppLogs;

  constructor(http: HttpClient) {
    super(http, '/apps');
    this.logs = new AppLogs(http);
  }

  async create(params: CreateAppParams): Promise<App> {
    return this.http.post<App>(this.basePath, params);
  }

  async list(params?: ListAppsParams): Promise<ListResponse<App>> {
    return this.http.get<ListResponse<App>>(`${this.basePath}${this.buildQueryString(params)}`);
  }

  async retrieve(id: string): Promise<App> {
    return this.http.get<App>(this.buildUrl(id));
  }

  async update(id: string, params: UpdateAppParams): Promise<App> {
    return this.http.patch<App>(this.buildUrl(id), params);
  }

  async delete(id: string): Promise<void> {
    await this.http.delete<void>(this.buildUrl(id));
  }

  async install(id: string): Promise<App> {
    return this.http.post<App>(`${this.basePath}/${id}/install`);
  }

  /** Checks whether the storefront script is in place (Shopify). */
  async verifyScript(id: string): Promise<VerifyAppScriptResult> {
    return this.http.get<VerifyAppScriptResult>(`${this.basePath}/${id}/script`);
  }

  async uninstall(id: string): Promise<App> {
    return this.http.delete<App>(`${this.basePath}/${id}/uninstall`);
  }
}
