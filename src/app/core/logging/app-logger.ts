import { Injectable } from '@angular/core';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class AppLogger {
  private isProduction = false;

  setProduction(value: boolean): void {
    this.isProduction = value;
  }

  log(message: string, context?: LogContext): void {
    if (this.isProduction) {
      // In production, could forward to an HTTP endpoint.
      return;
    }
    console.log(`[${this.timestamp()}] ${message}`, context ?? '');
  }

  info(message: string, context?: LogContext): void {
    if (this.isProduction) {
      return;
    }
    console.info(`[${this.timestamp()}] ${message}`, context ?? '');
  }

  warn(message: string, context?: LogContext): void {
    console.warn(`[${this.timestamp()}] ${message}`, context ?? '');
  }

  error(message: string, error?: unknown, context?: LogContext): void {
    console.error(`[${this.timestamp()}] ${message}`, error ?? '', context ?? '');
  }

  private timestamp(): string {
    return new Date().toISOString();
  }
}