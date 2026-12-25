import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from '../config/runtime-config.service';
import {
  CreateUserRequest,
  PagedResult,
  UpdateUserRequest,
  UserResponse,
} from '../models/user.models';

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);
  private readonly runtimeConfig = inject(RuntimeConfigService);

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
      `${this.runtimeConfig.apiBaseUrl()}/api/users`,
      { params }
    );
  }

  getUser(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(
      `${this.runtimeConfig.apiBaseUrl()}/api/users/${id}`
    );
  }

  createUser(
    payload: CreateUserRequest,
    idempotencyKey: string
  ): Observable<UserResponse> {
    return this.http.post<UserResponse>(
      `${this.runtimeConfig.apiBaseUrl()}/api/users`,
      payload,
      {
        headers: {
          'X-Api-Key': this.runtimeConfig.apiKey(),
          'Idempotency-Key': idempotencyKey,
        },
      }
    );
  }

  updateUser(id: string, payload: UpdateUserRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(
      `${this.runtimeConfig.apiBaseUrl()}/api/users/${id}`,
      payload,
      {
        headers: {
          'X-Api-Key': this.runtimeConfig.apiKey(),
        },
      }
    );
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.runtimeConfig.apiBaseUrl()}/api/users/${id}`,
      {
        headers: {
          'X-Api-Key': this.runtimeConfig.apiKey(),
        },
      }
    );
  }
}
