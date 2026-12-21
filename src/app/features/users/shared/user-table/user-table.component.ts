import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserResponse } from '../../../../core/models/user.models';

@Component({
  selector: 'app-user-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <table *ngIf="users()?.length" class="user-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Created</th>
          <th class="actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let user of users() ?? []">
          <td>{{ user.firstName }} {{ user.lastName }}</td>
          <td>{{ user.email }}</td>
          <td>{{ user.createdAt | date }}</td>
          <td class="actions">
            <button type="button" (click)="edit.emit(user.id)">Edit</button>
            <button type="button" class="delete" (click)="delete.emit(user.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
    <ng-container *ngIf="users() as u">
      <p *ngIf="u.length === 0">No users found.</p>
    </ng-container>
  `,
  styles: [
    `
      .user-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 1rem;
      }
      .user-table th,
      .user-table td {
        border: 1px solid #ccc;
        padding: 0.5rem;
        text-align: left;
      }
      .user-table th {
        background: #f5f5f5;
      }
      .actions {
        display: flex;
        gap: 0.5rem;
      }
      .actions button {
        padding: 0.25rem 0.5rem;
        cursor: pointer;
      }
      .actions button.delete {
        color: #b00;
      }
    `,
  ],
})
export class UserTableComponent {
  readonly users = input<UserResponse[] | null>(null);
  readonly loading = input(false);

  readonly edit = output<string>();
  readonly delete = output<string>();
}