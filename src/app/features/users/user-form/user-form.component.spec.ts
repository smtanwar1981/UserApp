import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserFormComponent } from './user-form.component';
import { UserFormStore } from './user-form.store';
import { UsersApi } from '../../../core/api/users.api';
import { Router } from '@angular/router';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { UserResponse } from '../../../core/models/user.models';

class MockUsersApi {
  searchUsers() { return of({ items: [], page: 1, pageSize: 20, totalCount: 0, totalPages: 0 }); }
  getUser() { return of(null as unknown as UserResponse); }
  createUser() { return of(null as unknown as UserResponse); }
  updateUser() { return of(null as unknown as UserResponse); }
  deleteUser() { return of(void 0); }
}

describe('UserFormComponent', () => {
  let store: UserFormStore;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormComponent],
      providers: [
        { provide: UsersApi, useClass: MockUsersApi },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({}),
              routeConfig: { path: '' },
            },
          },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(UserFormStore);
    router = TestBed.inject(Router);
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(UserFormComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should set create mode when no ID param', () => {
    const fixture = TestBed.createComponent(UserFormComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Create User');
  });

  it('should set edit mode when ID param present', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [UserFormComponent],
      providers: [
        { provide: UsersApi, useClass: MockUsersApi },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' }),
              routeConfig: { path: ':id/edit' },
            },
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(UserFormComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Edit User');
  });
});