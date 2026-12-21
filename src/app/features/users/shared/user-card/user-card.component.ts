import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserResponse } from '../../../../core/models/user.models';

@Component({
  selector: 'app-user-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div *ngIf="user() as user" class="user-card">
      <h2>{{ user.firstName }} {{ user.lastName }}</h2>
      <p><strong>Email:</strong> {{ user.email }}</p>
      <p><strong>ID:</strong> {{ user.id }}</p>
      <p><strong>Created:</strong> {{ user.createdAt | date }}</p>
      <p><strong>Updated:</strong> {{ user.updatedAt | date }}</p>
    </div>
  `,
  styles: [
    `
      .user-card {
        border: 1px solid #ccc;
        padding: 1rem;
        border-radius: 4px;
        max-width: 400px;
        margin-top: 1rem;
      }
      .user-card h2 {
        margin-top: 0;
      }
    `,
  ],
})
export class UserCardComponent {
  readonly user = input<UserResponse | null>(null);
}