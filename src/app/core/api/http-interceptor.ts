import {
  HttpInterceptorFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { RuntimeConfigService } from '../config/runtime-config.service';
import { ApiError } from '../errors/api-error.model';
import { AppLogger } from '../logging/app-logger';
import { catchError, throwError } from 'rxjs';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const runtimeConfig = inject(RuntimeConfigService);
  const logger = inject(AppLogger);

  const method = req.method.toUpperCase();
  const isWrite = method === 'POST' || method === 'PUT' || method === 'DELETE';

  let headers = req.headers;
  if (isWrite && runtimeConfig.apiKey()) {
    headers = headers.set('X-Api-Key', runtimeConfig.apiKey());
  }

  const authReq = req.clone({ headers });

  const start = performance.now();

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const duration = performance.now() - start;
      logger.error(
        `API request failed: ${method} ${req.urlWithParams}`,
        error,
        { status: error.status, durationMs: duration }
      );

      const apiError = buildApiError(error);
      return throwError(() => apiError);
    })
  ) as ReturnType<typeof next>;
};

function buildApiError(error: HttpErrorResponse): ApiError {
  return ApiError.fromHttpResponse(
    error.status,
    error.error,
    error.url ?? undefined
  );
}