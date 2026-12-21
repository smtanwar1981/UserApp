import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UsersApi } from '../../../core/api/users.api';
import {
  CreateUserRequest,
  UpdateUserRequest,
  UserResponse,
} from '../../../core/models/user.models';
import { ApiError } from '../../../core/errors/api-error.model';

export interface FormMode {
  type: 'create';
}

export interface EditMode {
  type: 'edit';
  id: string;
  original: UserResponse;
}

export type UserFormMode = FormMode | EditMode;

export interface UserFormState {
  firstName: string;
  lastName: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class UserFormStore {
  private readonly api = inject(UsersApi);

  readonly mode = signal<UserFormMode | null>(null);
  readonly form = signal<UserFormState>({ firstName: '', lastName: '', email: '' });
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly idempotencyKey = signal<string | null>(null);

  setMode = (mode: UserFormMode): void => {
    this.mode.set(mode);
    if (mode.type === 'edit') {
      this.form.set({
        firstName: mode.original.firstName,
        lastName: mode.original.lastName,
        email: mode.original.email,
      });
    } else {
      this.form.set({ firstName: '', lastName: '', email: '' });
    }
    this.error.set(null);
    this.idempotencyKey.set(null);
  };

  setField = (field: keyof UserFormState, value: string): void => {
    this.form.update((f) => ({ ...f, [field]: value }));
  };

  submit = async (): Promise<UserResponse | null> => {
    this.loading.set(true);
    this.error.set(null);

    const currentMode = this.mode();
    if (!currentMode) {
      this.loading.set(false);
      return null;
    }

    const payload: CreateUserRequest | UpdateUserRequest = {
      firstName: this.form().firstName.trim(),
      lastName: this.form().lastName.trim(),
      email: this.form().email.trim(),
    };

    try {
      if (currentMode.type === 'create') {
        const key = crypto.randomUUID();
        this.idempotencyKey.set(key);
        const result = await firstValueFrom(this.api.createUser(payload, key));
        return result ?? null;
      } else {
        const result = await firstValueFrom(
          this.api.updateUser(currentMode.id, payload)
        );
        return result ?? null;
      }
    } catch (err) {
      this.error.set(err as ApiError);
      return null;
    } finally {
      this.loading.set(false);
    }
  };
}