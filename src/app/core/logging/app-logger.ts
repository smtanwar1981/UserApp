import { Injectable, inject } from '@angular/core';
import { RuntimeConfigService } from '../config/runtime-config.service';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

const LEVEL_MAP: Record<LogLevel, string> = {
  debug: 'Debug',
  info: 'Information',
  warn: 'Warning',
  error: 'Error',
};

@Injectable({
  providedIn: 'root',
})
export class AppLogger {
  private readonly runtimeConfig = inject(RuntimeConfigService);
  private isProduction = false;

  setProduction(value: boolean): void {
    this.isProduction = value;
  }

  log(message: string, context?: LogContext): void {
    this.publish('debug', message, context);
    if (this.isProduction) {
      return;
    }
    console.log(`[${this.timestamp()}] ${message}`, context ?? '');
  }

  info(message: string, context?: LogContext): void {
    this.publish('info', message, context);
    if (this.isProduction) {
      return;
    }
    console.info(`[${this.timestamp()}] ${message}`, context ?? '');
  }

  warn(message: string, context?: LogContext): void {
    this.publish('warn', message, context);
    console.warn(`[${this.timestamp()}] ${message}`, context ?? '');
  }

  error(message: string, error?: unknown, context?: LogContext): void {
    this.publish('error', message, error === undefined && context === undefined ? undefined : { error, context });
    console.error(`[${this.timestamp()}] ${message}`, error ?? '', context ?? '');
  }

  private publish(level: LogLevel, message: string, context?: unknown): void {
    const url = this.runtimeConfig.logPublisherUrl() || '/logs';
    const details = context === undefined ? '' : ` ${this.serialize(context)}`;
    const body = JSON.stringify({
      source: 'userapp',
      level: LEVEL_MAP[level],
      message: `${message}${details}`,
    });

    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
  }

  private serialize(value: unknown): string {
    try {
      return JSON.stringify(value, (_key, nested) =>
        nested instanceof Error ? { name: nested.name, message: nested.message } : nested
      );
    } catch {
      return String(value);
    }
  }

  private timestamp(): string {
    return new Date().toISOString();
  }
}
