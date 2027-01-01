import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

// Runtime configuration loaded from /assets/runtime-config.json at app startup.
export interface RuntimeConfig {
  apiBaseUrl: string;
  apiKey: string;
  logPublisherUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private readonly http = inject(HttpClient);

  readonly apiBaseUrl = signal<string>('');
  readonly apiKey = signal<string>('');
  readonly logPublisherUrl = signal<string>('');

  load(): Promise<void> {
    return firstValueFrom(
      this.http.get<RuntimeConfig>('/assets/runtime-config.json')
    )
      .then((config) => {
        if (config) {
          this.apiBaseUrl.set(config.apiBaseUrl ?? '');
          this.apiKey.set(config.apiKey ?? '');
          this.logPublisherUrl.set(config.logPublisherUrl ?? '');
        }
      })
      .catch((err) => {
        console.warn('Failed to load runtime config', err);
      });
  }
}
