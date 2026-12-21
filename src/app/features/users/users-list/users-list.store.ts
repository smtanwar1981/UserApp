import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UsersApi } from '../../../core/api/users.api';
import { PagedResult, UserResponse } from '../../../core/models/user.models';
import { ApiError } from '../../../core/errors/api-error.model';

@Injectable({ providedIn: 'root' })
export class UsersListStore {
  private readonly api = inject(UsersApi);

  readonly users = signal<PagedResult<UserResponse> | null>(null);
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly searchQuery = signal('');
  readonly page = signal(1);
  readonly pageSize = 20;

  load = async (): Promise<void> => {
    this.loading.set(true);
    this.error.set(null);
    try {
      const result = await firstValueFrom(
        this.api.searchUsers(this.searchQuery(), this.page(), this.pageSize)
      );
      this.users.set(result);
    } catch (err) {
      this.error.set(err as ApiError);
      this.users.set(null);
    } finally {
      this.loading.set(false);
    }
  };

  search = (query: string): void => {
    this.searchQuery.set(query);
    this.page.set(1);
    this.load();
  };

  nextPage = (): void => {
    const current = this.users();
    if (!current) return;
    if (this.page() < current.totalPages) {
      this.page.set(this.page() + 1);
      this.load();
    }
  };

  prevPage = (): void => {
    if (this.page() > 1) {
      this.page.set(this.page() - 1);
      this.load();
    }
  };

  deleteUser = async (id: string): Promise<void> => {
    this.loading.set(true);
    this.error.set(null);
    try {
      await firstValueFrom(this.api.deleteUser(id));
      this.load();
    } catch (err) {
      this.error.set(err as ApiError);
    } finally {
      this.loading.set(false);
    }
  };
}