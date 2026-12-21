import { TestBed } from '@angular/core/testing';
import { ErrorBannerComponent } from './error-banner.component';

describe('ErrorBannerComponent', () => {
  it('should create the component', () => {
    const fixture = TestBed.createComponent(ErrorBannerComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display error message', () => {
    const fixture = TestBed.createComponent(ErrorBannerComponent);
    fixture.componentRef.setInput('error', 'Something went wrong');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Something went wrong');
  });

  it('should emit dismiss event when dismiss button clicked', () => {
    const fixture = TestBed.createComponent(ErrorBannerComponent);
    fixture.componentRef.setInput('error', 'Error');
    fixture.detectChanges();

    let dismissed = false;
    fixture.componentInstance.dismiss.subscribe(() => { dismissed = true; });

    const dismissButton = fixture.nativeElement.querySelector('.dismiss');
    dismissButton.click();

    expect(dismissed).toBe(true);
  });

  it('should not render when error is null', () => {
    const fixture = TestBed.createComponent(ErrorBannerComponent);
    fixture.componentRef.setInput('error', null);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.error-banner')).toBeNull();
  });
});