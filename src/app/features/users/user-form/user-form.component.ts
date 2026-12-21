import { Component, inject, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserFormStore } from './user-form.store';
import { UserFormFieldsComponent } from '../shared/user-form-fields/user-form-fields.component';
import { ErrorBannerComponent } from '../shared/error-banner/error-banner.component';
import { LoadingSpinnerComponent } from '../shared/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-user-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, UserFormFieldsComponent, ErrorBannerComponent, LoadingSpinnerComponent],
  template: `
    <div class="user-form-page">
      <h1>{{ isCreate() ? 'Create User' : 'Edit User' }}</h1>

      <app-error-banner
        [error]="store.error()?.detail || null"
        title="Save failed"
        (dismiss)="store.error.set(null)"
      ></app-error-banner>

      <app-loading-spinner [visible]="store.loading()"></app-loading-spinner>

      <app-user-form-fields
        [firstName]="store.form().firstName"
        [lastName]="store.form().lastName"
        [email]="store.form().email"
        [loading]="store.loading()"
        [buttonLabel]="isCreate() ? 'Create' : 'Update'"
        [showCancel]="true"
        (submit)="onSubmit()"
        (cancel)="onCancel()"
      ></app-user-form-fields>
    </div>
  `,
  styles: [
    `
      .user-form-page {
        max-width: 400px;
        margin: 0 auto;
        padding: 1rem;
      }
    `,
  ],
})
export class UserFormComponent implements OnInit {
  readonly store = inject(UserFormStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  isCreate = () => {
    const mode = this.store.mode();
    return mode ? mode.type === 'create' : true;
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const isEditRoute = this.route.snapshot.routeConfig?.path === ':id/edit';

    if (id && isEditRoute) {
      this.store.setMode({
        type: 'edit',
        id,
        original: {
          id,
          firstName: this.store.form().firstName,
          lastName: this.store.form().lastName,
          email: this.store.form().email,
          createdAt: '',
          updatedAt: '',
        },
      });
    } else {
      this.store.setMode({ type: 'create' });
    }
  }

  onSubmit(): void {
    this.store.submit().then((result) => {
      if (result) {
        this.router.navigate(['/users', result.id]);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/users']);
  }
}