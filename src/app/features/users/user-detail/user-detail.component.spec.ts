import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { UserDetailComponent } from './user-detail.component';
import { UserDetailStore } from './user-detail.store';
import { UsersApi } from '../../../core/api/users.api';
import { UserResponse } from '../../../core/models/user.models';

class MockUsersApi {
  searchUsers() { return of({ items: [], page: 1, pageSize: 20, totalCount: 0, totalPages: 0 }); }
  getUser() { return of(null as unknown as UserResponse); }
  createUser() { return of(null as unknown as UserResponse); }
  updateUser() { return of(null as unknown as UserResponse); }
  deleteUser() { return of(void 0); }
}

describe('UserDetailComponent', () => {
  let store: UserDetailStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserDetailComponent, RouterTestingModule.withRoutes([])],
      providers: [{ provide: UsersApi, useClass: MockUsersApi }],
    }).compileComponents();

    store = TestBed.inject(UserDetailStore);
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(UserDetailComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display user details when loaded', () => {
    const user: UserResponse = {
      id: '1',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-02',
    };
    store.user.set(user);

    const fixture = TestBed.createComponent(UserDetailComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Jane Smith');
    expect(compiled.textContent).toContain('jane@example.com');
  });

  it('should show error banner when error is set', () => {
    store.error.set({ status: 404, title: 'Not found', detail: 'User not found' } as any);

    const fixture = TestBed.createComponent(UserDetailComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('User not found');
  });
});