import { TestBed } from '@angular/core/testing';
import { UserFormFieldsComponent } from './user-form-fields.component';

describe('UserFormFieldsComponent', () => {
  it('should create the component', () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have default input values', () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    const component = fixture.componentInstance;
    expect(component.firstName).toBe('');
    expect(component.lastName).toBe('');
    expect(component.email).toBe('');
    expect(component.loading).toBe(false);
    expect(component.buttonLabel).toBe('Save');
    expect(component.showCancel).toBe(true);
  });

  it('should allow setting input values', () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    const component = fixture.componentInstance;
    component.firstName = 'John';
    component.lastName = 'Doe';
    component.email = 'john@example.com';
    component.loading = true;
    component.buttonLabel = 'Update';
    component.showCancel = false;

    expect(component.firstName).toBe('John');
    expect(component.lastName).toBe('Doe');
    expect(component.email).toBe('john@example.com');
    expect(component.loading).toBe(true);
    expect(component.buttonLabel).toBe('Update');
    expect(component.showCancel).toBe(false);
  });

  it('should emit submit event when form submitted', () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    fixture.detectChanges();

    let submitted = false;
    fixture.componentInstance.submit.subscribe(() => { submitted = true; });

    const form = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit'));

    expect(submitted).toBe(true);
  });

  it('should emit cancel event', () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    fixture.detectChanges();

    let cancelled = false;
    fixture.componentInstance.cancel.subscribe(() => { cancelled = true; });

    fixture.componentInstance.cancel.emit();

    expect(cancelled).toBe(true);
  });

  it('should emit change events when inputs change', async () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const changes: Record<string, string[]> = { firstName: [], lastName: [], email: [] };
    fixture.componentInstance.firstNameChange.subscribe((v) => {
      changes['firstName'].push(v);
      fixture.componentInstance.firstName = v;
    });
    fixture.componentInstance.lastNameChange.subscribe((v) => {
      changes['lastName'].push(v);
      fixture.componentInstance.lastName = v;
    });
    fixture.componentInstance.emailChange.subscribe((v) => {
      changes['email'].push(v);
      fixture.componentInstance.email = v;
    });

    const firstNameInput = fixture.nativeElement.querySelector(
      'input[name="firstName"]'
    ) as HTMLInputElement;
    const lastNameInput = fixture.nativeElement.querySelector(
      'input[name="lastName"]'
    ) as HTMLInputElement;
    const emailInput = fixture.nativeElement.querySelector(
      'input[name="email"]'
    ) as HTMLInputElement;

    firstNameInput.value = 'Ada';
    firstNameInput.dispatchEvent(new Event('input'));
    lastNameInput.value = 'Lovelace';
    lastNameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'ada@example.com';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(changes['firstName']).toEqual(['Ada']);
    expect(changes['lastName']).toEqual(['Lovelace']);
    expect(changes['email']).toEqual(['ada@example.com']);
  });

  it('should hide validation errors until a field is touched or dirty', async () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.field-error').length).toBe(0);

    const firstNameInput = element.querySelector('input[name="firstName"]') as HTMLInputElement;
    firstNameInput.value = 'Ada';
    firstNameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    firstNameInput.value = '';
    firstNameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    const errors = element.querySelectorAll('.field-error');
    expect(errors.length).toBe(1);
    expect(errors[0].textContent).toContain('First name is required');
  });

  it('should mark the form invalid when no fields are filled', async () => {
    const fixture = TestBed.createComponent(UserFormFieldsComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button[type="submit"]'
    ) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});