import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AppLogger } from './core/logging/app-logger';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav class="app-nav">
      <a routerLink="/users" routerLinkActive="active">Users</a>
      <a routerLink="/users/new" routerLinkActive="active">Create User</a>
    </nav>
    <div class="app-container">
      <router-outlet />
    </div>
  `,
  styles: [
    `
      .app-nav {
        display: flex;
        gap: 1rem;
        padding: 1rem;
        border-bottom: 1px solid #ccc;
        background: #f5f5f5;
      }
      .app-nav a {
        text-decoration: none;
        color: #333;
        font-weight: 500;
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
      }
      .app-nav a.active {
        color: #b00;
        font-weight: bold;
      }
      .app-nav a:hover {
        background: #e5e5e5;
      }
      .app-container {
        padding: 1rem;
      }
    `,
  ],
})
export class AppComponent {
  private readonly logger = inject(AppLogger);

  constructor() {
    this.logger.info('UserApp started');
  }
}