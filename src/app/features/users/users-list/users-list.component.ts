import { Component, inject, ChangeDetectionStrategy, effect } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UsersListStore } from './users-list.store';
import { UserTableComponent } from '../shared/user-table/user-table.component';
import { ErrorBannerComponent } from '../shared/error-banner/error-banner.component';
import { LoadingSpinnerComponent } from '../shared/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-users-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, UserTableComponent, ErrorBannerComponent, LoadingSpinnerComponent, ConfirmDialogComponent],
  template: `
    <div class="users-list">
      <h1>Users</h1>

      <app-error-banner
        [error]="store.error()?.detail || null"
        title="Error loading users"
        (dismiss)="store.error.set(null)"
      ></app-error-banner>

      <div class="search-bar">
        <input
          type="text"
          placeholder="Search by name, email, or ID"
          [value]="store.searchQuery()"
          (input)="onSearch($event)"
        />
        <button type="button" (click)="store.page.set(1); store.load()">Search</button>
      </div>

      <app-loading-spinner [visible]="store.loading()"></app-loading-spinner>

      <app-user-table
        [users]="store.users()?.items ?? null"
        [loading]="store.loading()"
        (edit)="onEdit($event)"
        (delete)="onDelete($event)"
      ></app-user-table>

      <div *ngIf="store.users()" class="pagination">
        <button type="button" (click)="store.prevPage()" [disabled]="store.page() === 1">Previous</button>
        <span>Page {{ store.page() }} of {{ store.users()?.totalPages }}</span>
        <button type="button" (click)="store.nextPage()" [disabled]="store.page() >= (store.users()?.totalPages ?? 0)">Next</button>
      </div>

      <app-confirm-dialog
        *ngIf="confirmDeleteId"
        [message]="'Are you sure you want to delete this user?'"
        (confirm)="confirmDelete()"
        (cancel)="confirmDeleteId = null"
      ></app-confirm-dialog>
    </div>
  `,
  styles: [
    `
      .users-list {
        max-width: 800px;
        margin: 0 auto;
        padding: 1rem;
      }
      .search-bar {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }
      .search-bar input {
        flex: 1;
        padding: 0.5rem;
        border: 1px solid #ccc;
        border-radius: 4px;
        font-size: 1rem;
      }
      .search-bar button {
        padding: 0.5rem 1rem;
        cursor: pointer;
      }
      .pagination {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
      }
      .pagination button {
        padding: 0.25rem 0.75rem;
        cursor: pointer;
      }
      .pagination button[disabled] {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `,
  ],
})
export class UsersListComponent {
  readonly store = inject(UsersListStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  confirmDeleteId: string | null = null;

  constructor() {
    effect(() => {
      const q = this.route.snapshot.queryParamMap.get('q') ?? '';
      const p = parseInt(this.route.snapshot.queryParamMap.get('page') ?? '1', 10);
      if (q !== this.store.searchQuery() || p !== this.store.page()) {
        this.store.searchQuery.set(q);
        this.store.page.set(p);
        this.store.load();
      }
    });
  }

  ngOnInit(): void {
    this.store.load();
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.store.search(input.value);
  }

  onEdit(id: string): void {
    this.router.navigate(['/users', id, 'edit']);
  }

  onDelete(id: string): void {
    this.confirmDeleteId = id;
  }

  confirmDelete(): void {
    const id = this.confirmDeleteId;
    if (!id) return;
    this.confirmDeleteId = null;
    this.store.deleteUser(id).then(() => {
      this.confirmDeleteId = null;
    });
  }
}