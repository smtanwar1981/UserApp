import {
  ApplicationConfig,
  APP_INITIALIZER,
  importProvidersFrom,
} from '@angular/core';
import { provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { routes } from './app.routes';
import { httpInterceptor } from './core/api/http-interceptor';
import { APP_CONFIG } from './core/config/app-config';
import { RuntimeConfigService } from './core/config/runtime-config.service';
import { environment } from '../environments/environment';

export function runtimeConfigInitializerFactory(
  runtimeConfigService: RuntimeConfigService
): () => Promise<void> {
  return () => runtimeConfigService.load();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([httpInterceptor])),
    importProvidersFrom(FormsModule),
    { provide: APP_CONFIG, useValue: environment },
    RuntimeConfigService,
    {
      provide: APP_INITIALIZER,
      useFactory: runtimeConfigInitializerFactory,
      deps: [RuntimeConfigService],
      multi: true,
    },
  ],
};