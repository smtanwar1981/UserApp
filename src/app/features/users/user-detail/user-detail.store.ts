import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UsersApi } from '../../../core/api/users.api';
import { UserResponse } from '../../../core/models/user.models';
import { ApiError } from '../../../core/errors/api-error.model';

@Injectable({ providedIn: 'root' })
export class UserDetailStore {
  private readonly api = inject(UsersApi);

  readonly user = signal<UserResponse | null>(null);
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);

  load = async (id: string): Promise<void> => {
    this.loading.set(true);
    this.error.set(null);
    try {
      const user = await firstValueFrom(this.api.getUser(id));
      this.user.set(user ?? null);
    } catch (err) {
      this.error.set(err as ApiError);
      this.user.set(null);
    } finally {
      this.loading.set(false);
    }
  };

  deleteUser = async (id: string): Promise<void> => {
    this.loading.set(true);
    this.error.set(null);
    try {
      await firstValueFrom(this.api.deleteUser(id));
      this.user.set(null);
    } catch (err) {
      this.error.set(err as ApiError);
    } finally {
      this.loading.set(false);
    }
  };
}