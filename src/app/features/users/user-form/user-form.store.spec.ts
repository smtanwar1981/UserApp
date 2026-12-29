import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UsersApi } from '../../../core/api/users.api';
import { UserResponse } from '../../../core/models/user.models';
import { createIdempotencyKey, UserFormStore } from './user-form.store';

const testUser: UserResponse = {
  id: '1',
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('UserFormStore', () => {
  let store: UserFormStore;
  let api: jasmine.SpyObj<UsersApi>;

  beforeEach(() => {
    api = jasmine.createSpyObj<UsersApi>('UsersApi', [
      'searchUsers',
      'getUser',
      'createUser',
      'updateUser',
      'deleteUser',
    ]);
    api.getUser.and.returnValue(of(testUser));
    api.createUser.and.returnValue(of(testUser));
    api.updateUser.and.returnValue(of(testUser));

    TestBed.configureTestingModule({
      providers: [{ provide: UsersApi, useValue: api }],
    });

    store = TestBed.inject(UserFormStore);
  });

  it('should generate a UUID v4 idempotency key', () => {
    const key = createIdempotencyKey();
    expect(key).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
  });

  it('should send the entered values and idempotency key on create', async () => {
    store.setMode({ type: 'create' });
    store.setField('firstName', ' Grace ');
    store.setField('lastName', ' Hopper ');
    store.setField('email', ' grace@example.com ');

    const result = await store.submit();

    expect(result).toEqual(testUser);
    expect(api.createUser).toHaveBeenCalledTimes(1);
    const [payload, idempotencyKey] = api.createUser.calls.mostRecent().args;
    expect(payload).toEqual({
      firstName: 'Grace',
      lastName: 'Hopper',
      email: 'grace@example.com',
    });
    expect(idempotencyKey).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
    expect(store.idempotencyKey()).toBe(idempotencyKey);
  });

  it('should load the existing user when entering edit mode', async () => {
    await store.loadForEdit('1');

    expect(api.getUser).toHaveBeenCalledWith('1');
    expect(store.mode()?.type).toBe('edit');
    expect(store.form()).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
    });
    expect(store.loading()).toBe(false);
  });
});
