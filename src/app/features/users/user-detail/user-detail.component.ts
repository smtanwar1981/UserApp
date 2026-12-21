import { Component, inject, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserDetailStore } from './user-detail.store';
import { UserCardComponent } from '../shared/user-card/user-card.component';
import { ErrorBannerComponent } from '../shared/error-banner/error-banner.component';
import { LoadingSpinnerComponent } from '../shared/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, UserCardComponent, ErrorBannerComponent, LoadingSpinnerComponent, ConfirmDialogComponent],
  template: `
    <div class="user-detail">
      <h1>User Details</h1>

      <app-error-banner
        [error]="store.error()?.detail || null"
        title="Error loading user"
        (dismiss)="store.error.set(null)"
      ></app-error-banner>

      <app-loading-spinner [visible]="store.loading()"></app-loading-spinner>

      <app-user-card [user]="store.user()"></app-user-card>

      <div *ngIf="store.user()" class="actions">
        <button type="button" (click)="onEdit()">Edit</button>
        <button type="button" class="delete" (click)="onDelete()">Delete</button>
      </div>

      <app-confirm-dialog
        *ngIf="confirmDelete"
        [message]="'Are you sure you want to delete this user?'"
        (confirm)="confirmDeleteAction()"
        (cancel)="confirmDelete = false"
      ></app-confirm-dialog>
    </div>
  `,
  styles: [
    `
      .user-detail {
        max-width: 500px;
        margin: 0 auto;
        padding: 1rem;
      }
      .actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 1rem;
      }
      .actions button {
        padding: 0.25rem 0.75rem;
        cursor: pointer;
      }
      .actions button.delete {
        color: #b00;
      }
    `,
  ],
})
export class UserDetailComponent implements OnInit {
  readonly store = inject(UserDetailStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  confirmDelete = false;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.store.load(id);
    }
  }

  onEdit(): void {
    const user = this.store.user();
    if (user) {
      this.router.navigate(['/users', user.id, 'edit']);
    }
  }

  onDelete(): void {
    this.confirmDelete = true;
  }

  confirmDeleteAction(): void {
    const user = this.store.user();
    if (!user) return;
    this.confirmDelete = false;
    this.store.deleteUser(user.id).then(() => {
      this.router.navigate(['/users']);
    });
  }
}