import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-form-fields',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  template: `
    <form class="user-form" (ngSubmit)="submit.emit()">
      <div class="form-field">
        <label>First Name</label>
        <input
          type="text"
          name="firstName"
          [(ngModel)]="firstName"
          required
          maxlength="100"
        />
        <div *ngIf="firstName.length === 0" class="field-error">
          First name is required (max 100 characters).
        </div>
      </div>
      <div class="form-field">
        <label>Last Name</label>
        <input
          type="text"
          name="lastName"
          [(ngModel)]="lastName"
          required
          maxlength="100"
        />
        <div *ngIf="lastName.length === 0" class="field-error">
          Last name is required (max 100 characters).
        </div>
      </div>
      <div class="form-field">
        <label>Email</label>
        <input
          type="email"
          name="email"
          [(ngModel)]="email"
          required
          email
          maxlength="254"
        />
        <div *ngIf="email.length === 0" class="field-error">
          A valid email address is required (max 254 characters).
        </div>
      </div>
      <div class="form-actions">
        <button type="submit" [disabled]="!firstName || !lastName || !email || loading">{{ buttonLabel }}</button>
        <button type="button" class="secondary" (click)="cancel.emit()" *ngIf="showCancel">Cancel</button>
      </div>
    </form>
  `,
  styles: [
    `
      .user-form {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        max-width: 400px;
        margin-top: 1rem;
      }
      .form-field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .form-field label {
        font-weight: 500;
        font-size: 0.875rem;
      }
      .form-field input {
        padding: 0.5rem;
        border: 1px solid #ccc;
        border-radius: 4px;
        font-size: 1rem;
      }
      .field-error {
        color: #b00;
        font-size: 0.75rem;
        margin: 0;
      }
      .form-actions {
        display: flex;
        gap: 0.5rem;
        justify-content: flex-end;
        margin-top: 0.5rem;
      }
      .form-actions button {
        padding: 0.5rem 1rem;
        cursor: pointer;
      }
      .form-actions button[disabled] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .form-actions button.secondary {
        background: transparent;
        border: 1px solid #999;
      }
    `,
  ],
})
export class UserFormFieldsComponent {
  @Input() firstName = '';
  @Input() lastName = '';
  @Input() email = '';
  @Input() loading = false;
  @Input() buttonLabel = 'Save';
  @Input() showCancel = true;

  @Output() submit = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}