import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { UsersListComponent } from './users-list.component';
import { UsersListStore } from './users-list.store';
import { UsersApi } from '../../../core/api/users.api';
import { UserResponse } from '../../../core/models/user.models';

class MockUsersApi {
  searchUsers() {
    return of({
      items: [],
      page: 1,
      pageSize: 20,
      totalCount: 0,
      totalPages: 0,
    });
  }
  getUser() { return of(null as unknown as UserResponse); }
  createUser() { return of(null as unknown as UserResponse); }
  updateUser() { return of(null as unknown as UserResponse); }
  deleteUser() { return of(void 0); }
}

describe('UsersListComponent', () => {
  let store: UsersListStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersListComponent, RouterTestingModule.withRoutes([])],
      providers: [{ provide: UsersApi, useClass: MockUsersApi }],
    }).compileComponents();

    store = TestBed.inject(UsersListStore);
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(UsersListComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load users on init', async () => {
    store.users.set({
      items: [{ id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', createdAt: '2024-01-01', updatedAt: '2024-01-01' }],
      page: 1,
      pageSize: 20,
      totalCount: 1,
      totalPages: 1,
    });

    const fixture = TestBed.createComponent(UsersListComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('John Doe');
  });

  it('should show error banner when error is set', () => {
    const fixture = TestBed.createComponent(UsersListComponent);
    fixture.detectChanges();

    store.error.set({ status: 404, title: 'Not found', detail: 'User not found' } as any);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('User not found');
  });

  it('should show loading spinner when loading is true', () => {
    store.loading.set(true);

    const fixture = TestBed.createComponent(UsersListComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-loading-spinner')).toBeTruthy();
  });
});