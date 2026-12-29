import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { UserFormComponent } from './user-form.component';
import { UserFormStore } from './user-form.store';
import { UsersApi } from '../../../core/api/users.api';
import { Router } from '@angular/router';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { UserResponse } from '../../../core/models/user.models';

const testUser: UserResponse = {
  id: '1',
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

class MockUsersApi {
  searchUsers() { return of({ items: [], page: 1, pageSize: 20, totalCount: 0, totalPages: 0 }); }
  getUser() { return of(testUser); }
  createUser() { return of(testUser); }
  updateUser() { return of(testUser); }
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

  it('should set edit mode when ID param present', async () => {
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
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Edit User');
  });

  it('should load existing user values into the edit form', async () => {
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
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const firstNameInput = compiled.querySelector('input[name="firstName"]') as HTMLInputElement;
    const lastNameInput = compiled.querySelector('input[name="lastName"]') as HTMLInputElement;
    const emailInput = compiled.querySelector('input[name="email"]') as HTMLInputElement;

    expect(firstNameInput.value).toBe('Ada');
    expect(lastNameInput.value).toBe('Lovelace');
    expect(emailInput.value).toBe('ada@example.com');
  });

  it('should propagate field changes to the store', async () => {
    const fixture = TestBed.createComponent(UserFormComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector(
      'input[name="firstName"]'
    ) as HTMLInputElement;
    input.value = 'Grace';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(store.form().firstName).toBe('Grace');
  });
});