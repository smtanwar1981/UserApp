import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';
import {
  CreateUserRequest,
  PagedResult,
  UpdateUserRequest,
  UserResponse,
} from '../models/user.models';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);

  searchUsers(
    query: string,
    page: number,
    pageSize: number
  ): Observable<PagedResult<UserResponse>> {
    const params: Record<string, string | number> = { page, pageSize };
    if (query) {
      params['q'] = query;
    }
    return this.http.get<PagedResult<UserResponse>>(
      `${this.config.apiBaseUrl}/api/users`,
      { params }
    );
  }

  getUser(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(
      `${this.config.apiBaseUrl}/api/users/${id}`
    );
  }

  createUser(
    payload: CreateUserRequest,
    idempotencyKey: string
  ): Observable<UserResponse> {
    return this.http.post<UserResponse>(
      `${this.config.apiBaseUrl}/api/users`,
      payload,
      {
        headers: {
          'X-Api-Key': this.config.apiKey,
          'Idempotency-Key': idempotencyKey,
        },
      }
    );
  }

  updateUser(id: string, payload: UpdateUserRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(
      `${this.config.apiBaseUrl}/api/users/${id}`,
      payload,
      {
        headers: {
          'X-Api-Key': this.config.apiKey,
        },
      }
    );
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.config.apiBaseUrl}/api/users/${id}`,
      {
        headers: {
          'X-Api-Key': this.config.apiKey,
        },
      }
    );
  }
}