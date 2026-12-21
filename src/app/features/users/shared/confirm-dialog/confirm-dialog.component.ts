import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div *ngIf="message()" class="confirm-dialog">
      <p class="confirm-message">{{ message() }}</p>
      <div class="confirm-actions">
        <button type="button" class="cancel" (click)="cancel.emit()">Cancel</button>
        <button type="button" class="confirm" (click)="confirm.emit()">Confirm</button>
      </div>
    </div>
  `,
  styles: [
    `
      .confirm-dialog {
        border: 1px solid #ccc;
        background: #fff;
        padding: 1rem;
        border-radius: 4px;
        max-width: 400px;
        margin: 1rem auto;
      }
      .confirm-message {
        margin: 0 0 1rem;
      }
      .confirm-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
      }
      .confirm-actions button {
        padding: 0.25rem 0.75rem;
        cursor: pointer;
      }
      .confirm-actions button.confirm {
        background: #b00;
        color: #fff;
        border: none;
      }
      .confirm-actions button.cancel {
        background: transparent;
        border: 1px solid #999;
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  readonly message = input<string | null>(null);
  readonly confirm = output<void>();
  readonly cancel = output<void>();
}