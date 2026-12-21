import { TestBed } from '@angular/core/testing';
import { UserCardComponent } from './user-card.component';
import { UserResponse } from '../../../../core/models/user.models';

describe('UserCardComponent', () => {
  it('should create the component', () => {
    const fixture = TestBed.createComponent(UserCardComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display user details', () => {
    const user: UserResponse = {
      id: '1',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-02',
    };

    const fixture = TestBed.createComponent(UserCardComponent);
    fixture.componentRef.setInput('user', user);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Jane Smith');
    expect(compiled.textContent).toContain('jane@example.com');
    expect(compiled.textContent).toContain('1');
  });

  it('should render nothing when user is null', () => {
    const fixture = TestBed.createComponent(UserCardComponent);
    fixture.componentRef.setInput('user', null);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toBe('');
  });
});