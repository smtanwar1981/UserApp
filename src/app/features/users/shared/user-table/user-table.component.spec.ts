import { TestBed } from '@angular/core/testing';
import { UserTableComponent } from './user-table.component';
import { UserResponse } from '../../../../core/models/user.models';

describe('UserTableComponent', () => {
  it('should create the component', () => {
    const fixture = TestBed.createComponent(UserTableComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render user rows', () => {
    const users: UserResponse[] = [
      { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ];

    const fixture = TestBed.createComponent(UserTableComponent);
    fixture.componentRef.setInput('users', users);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('John Doe');
    expect(compiled.textContent).toContain('john@example.com');
  });

  it('should emit edit event when edit button clicked', () => {
    const fixture = TestBed.createComponent(UserTableComponent);
    fixture.componentRef.setInput('users', [{ id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', createdAt: '2024-01-01', updatedAt: '2024-01-01' }]);
    fixture.detectChanges();

    let emittedId = '';
    fixture.componentInstance.edit.subscribe((id: string) => { emittedId = id; });

    const editButton = fixture.nativeElement.querySelector('button');
    editButton.click();

    expect(emittedId).toEqual('1');
  });

  it('should show no users message when empty', () => {
    const fixture = TestBed.createComponent(UserTableComponent);
    fixture.componentRef.setInput('users', []);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No users found.');
  });

  it('should render nothing when users is null', () => {
    const fixture = TestBed.createComponent(UserTableComponent);
    fixture.componentRef.setInput('users', null);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('table')).toBeNull();
  });
});