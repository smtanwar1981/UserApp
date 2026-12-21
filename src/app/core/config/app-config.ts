import { InjectionToken } from '@angular/core';

export interface AppConfig {
  apiBaseUrl: string;
  apiKey: string;
  defaultPageSize: number;
  retryAttempts: number;
  retryDelayMs: number;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG');