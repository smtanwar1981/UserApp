import { ProblemDetails } from '../models/user.models';

export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly detail: string;
  readonly errors?: Record<string, string[]>;
  readonly traceId?: string;

  constructor(
    status: number,
    title: string,
    detail: string,
    errors?: Record<string, string[]>,
    traceId?: string
  ) {
    super(title);
    this.name = 'ApiError';
    this.status = status;
    this.title = title;
    this.detail = detail;
    this.errors = errors;
    this.traceId = traceId;
  }

  static fromHttpResponse(status: number, body: any, url?: string): ApiError {
    const problem = body as ProblemDetails;
    return new ApiError(
      status,
      problem?.title || 'Error',
      problem?.detail || `Request to ${url ?? 'unknown'} failed`,
      problem?.errors,
      problem?.traceId
    );
  }
}