import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div *ngIf="error()" class="error-banner">
      <span class="error-title">{{ title() }}</span>
      <span class="error-detail">{{ error() }}</span>
      <button type="button" class="dismiss" (click)="dismiss.emit()">Dismiss</button>
    </div>
  `,
  styles: [
    `
      .error-banner {
        background: #fee2e2;
        border: 1px solid #b00;
        color: #b00;
        padding: 0.75rem;
        border-radius: 4px;
        margin-bottom: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .error-title {
        font-weight: bold;
      }
      .error-detail {
        font-size: 0.875rem;
      }
      .dismiss {
        align-self: flex-end;
        background: transparent;
        border: none;
        color: #b00;
        cursor: pointer;
        text-decoration: underline;
      }
    `,
  ],
})
export class ErrorBannerComponent {
  readonly error = input<string | null>(null);
  readonly title = input('Error');
  readonly dismiss = output<void>();
}