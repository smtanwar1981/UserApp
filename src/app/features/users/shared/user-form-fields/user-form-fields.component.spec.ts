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
});