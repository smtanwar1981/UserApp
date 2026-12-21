import { TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  it('should create the component', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display confirmation message', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('message', 'Are you sure?');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Are you sure?');
  });

  it('should emit confirm event when confirm button clicked', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('message', 'Delete?');
    fixture.detectChanges();

    let confirmed = false;
    fixture.componentInstance.confirm.subscribe(() => { confirmed = true; });

    const confirmButton = fixture.nativeElement.querySelector('.confirm');
    confirmButton.click();

    expect(confirmed).toBe(true);
  });

  it('should emit cancel event when cancel button clicked', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('message', 'Delete?');
    fixture.detectChanges();

    let cancelled = false;
    fixture.componentInstance.cancel.subscribe(() => { cancelled = true; });

    const cancelButton = fixture.nativeElement.querySelector('.cancel');
    cancelButton.click();

    expect(cancelled).toBe(true);
  });

  it('should not render when message is null', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('message', null);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.confirm-dialog')).toBeNull();
  });
});