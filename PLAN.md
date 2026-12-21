# AI Model-Agnostic Plan: Angular SPA for User API

This plan is written so that **any AI model** can follow it step by step and produce the same Angular SPA. It is language-agnostic, framework-specific (Angular 17+), and assumes no prior context beyond the User API contract.

---

## 0. Prerequisites (verified before starting)

- Node.js LTS (18+) and npm are installed.
- Angular CLI is installed globally: `npm i -g @angular/cli`
- The User API is running at `http://localhost:5145` (default from `UserApi.http`).
- Target directory: `C:\sourceCode\backend\open-code\UserApp` (empty).

---

## 1. API Contract (source of truth)

Do not guess the API shape. Use these exact contracts derived from the backend source.

### Base URL
```
http://localhost:5145
```

### Endpoints

| Method | Path | Auth headers | Query / Body | Success | Errors |
|--------|------|-------------|--------------|---------|--------|
| GET | `/api/users` | none | `q?`, `page?`, `pageSize?` | 200 `PagedResult<UserResponse>` | 400 |
| GET | `/api/users/{id:guid}` | none | path `id` | 200 `UserResponse` | 404 |
| POST | `/api/users` | `X-Api-Key`, `Idempotency-Key` | JSON body | 201 `UserResponse` | 400, 401, 409, 422, 429 |
| PUT | `/api/users/{id:guid}` | `X-Api-Key` | JSON body | 200 `UserResponse` | 400, 401, 404, 409, 429 |
| DELETE | `/api/users/{id:guid}` | `X-Api-Key` | path `id` | 204 | 401, 404, 429 |

### Types (TypeScript)

```ts
export interface UserResponse {
  id: string; // Guid as string
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface CreateUserRequest {
  firstName: string; // 1-100 chars
  lastName: string;  // 1-100 chars
  email: string;     // valid email, max 254
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
}

// RFC 9457 ProblemDetails shape returned by the API on errors
export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: Record<string, string[]>; // validation field errors
  traceId?: string;
}
```

### Auth & Idempotency rules

- **Read endpoints (GET)**: no headers required.
- **Write endpoints (POST, PUT, DELETE)**: require `X-Api-Key` header. Value comes from environment config (see step 3).
- **POST** additionally requires `Idempotency-Key` header. The frontend must generate a UUID for each create attempt and reuse it on retry of the same payload. Same key + different payload = 422.
- **Rate limiting**: writes are limited to 30 requests/minute per IP. On 429, the API returns `Retry-After: 60`. The frontend must surface this to the user and not blindly retry.

---

## 2. Project structure (modular, smart/dumb component pattern)

```
UserApp/
├── angular.json
├── package.json
├── tsconfig.json
├── src/
│   ├── app/
│   │   ├── app.config.ts            // Bootstrap providers (HTTP, env, etc.)
│   │   ├── app.routes.ts            // Route definitions
│   │   ├── app.component.ts         // Shell (router-outlet + nav)
│   │   ├── app.component.html
│   │   ├── core/                    // Singleton services, models, interceptors
│   │   │   ├── api/
│   │   │   │   ├── users.api.ts     // Low-level HTTP calls (signals-based)
│   │   │   │   └── http-interceptor.ts // Auth header, error mapping, retry
│   │   │   ├── models/
│   │   │   │   └── user.models.ts   // All TS interfaces
│   │   │   ├── config/
│   │   │   │   └── app-config.ts    // API base URL, API key, defaults
│   │   │   └── errors/
│   │   │       └── api-error.model.ts
│   │   ├── features/
│   │   │   ├── users/
│   │   │   │   ├── users-list/          // Smart component (container)
│   │   │   │   │   ├── users-list.component.ts
│   │   │   │   │   ├── users-list.component.html
│   │   │   │   │   ├── users-list.component.spec.ts
│   │   │   │   │   └── users-list.store.ts // Signal state
│   │   │   │   ├── user-detail/         // Smart component
│   │   │   │   │   ├── user-detail.component.ts
│   │   │   │   │   ├── user-detail.component.html
│   │   │   │   │   ├── user-detail.component.spec.ts
│   │   │   │   │   └── user-detail.store.ts
│   │   │   │   ├── user-form/           // Smart component (create & edit)
│   │   │   │   │   ├── user-form.component.ts
│   │   │   │   │   ├── user-form.component.html
│   │   │   │   │   ├── user-form.component.spec.ts
│   │   │   │   │   └── user-form.store.ts
│   │   │   │   └── users.feature.ts     // Route lazy-loading config
│   │   │   └── shared/                  // Dumb components (presentational)
│   │   │       ├── user-table/          // Dumb: displays list, emits events
│   │   │       ├── user-card/           // Dumb: single user display
│   │   │       ├── user-form-fields/    // Dumb: Signal form inputs
│   │   │       ├── error-banner/        // Dumb: displays API error
│   │   │       ├── loading-spinner/     // Dumb: inline spinner
│   │   │       └── confirm-dialog/      // Dumb: delete confirmation
│   │   └── shared/                      // Shared pipes, directives
│   │       └── pipes/
│   │           └── safe-url.pipe.ts
│   ├── assets/
│   └── environments/
│       ├── environment.ts             // dev config
│       └── environment.prod.ts        // prod config
├── PLAN.md                            // This file
└── README.md                          // Build/run instructions
```

**Smart vs Dumb rule:**
- **Smart components** (in `features/*`): own signal state, call API services, handle errors, subscribe to router params, manage retries.
- **Dumb components** (in `features/*/shared/`): receive inputs via `@Input`, emit outputs via `@Output`, no service injection, no API knowledge, no routing.

---

## 3. Environment configuration

Create `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:5145',
  apiKey: 'dev-only-api-key-change-me', // matches UserApi.http @ApiKey
  defaultPageSize: 20,
  retryAttempts: 3,
  retryDelayMs: 1000,
};
```

Create `src/environments/environment.prod.ts` with `production: true` and empty `apiKey` (to be injected at deploy time).

**Rule:** Never hardcode the API key inside components. Inject it via the config token.

---

## 4. Core layer (step-by-step)

### 4.1 Models (`src/app/core/models/user.models.ts`)
Export all interfaces from section 1. Keep them pure TypeScript, no Angular decorators.

### 4.2 Config token (`src/app/core/config/app-config.ts`)
```ts
export interface AppConfig {
  apiBaseUrl: string;
  apiKey: string;
  defaultPageSize: number;
  retryAttempts: number;
  retryDelayMs: number;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG');
```

Provide it in `app.config.ts` using `environment`.

### 4.3 API service (`src/app/core/api/users.api.ts`)
**Signal-based, no Observables, no manual subscriptions.**

```ts
@Injectable({ providedIn: 'root' })
export class UsersApi {
  private http = inject(HttpClient);
  private config = inject(APP_CONFIG);

  // Returns a signal of the HTTP response. Caller manages subscription via async pipe or toSignal.
  searchUsers(query: string, page: number, pageSize: number): Observable<PagedResult<UserResponse>>;
  getUser(id: string): Observable<UserResponse>;
  createUser(payload: CreateUserRequest, idempotencyKey: string): Observable<UserResponse>;
  updateUser(id: string, payload: UpdateUserRequest): Observable<UserResponse>;
  deleteUser(id: string): Observable<void>;
}
```

**Rule:** Use `Observable` only at the service boundary (return type from `HttpClient`). Convert to `signal` immediately in the store layer using `toSignal`. Never store an `Observable` in a component. Never call `.subscribe()` manually in a component.

### 4.4 HTTP interceptor (`src/app/core/api/http-interceptor.ts`)
Implement `HttpInterceptorFn`. Responsibilities:

1. **Auth header**: inject `X-Api-Key` on all write-method requests (POST, PUT, DELETE). Do not add on GET.
2. **Error mapping**: catch `HttpErrorResponse`, map to `ProblemDetails`, throw a typed `ApiError`.
3. **Retry**: on 429 (rate limit), read `Retry-After` header, wait, retry up to `retryAttempts`. On other 5xx, retry up to `retryAttempts` with exponential backoff. Do not retry 4xx except 429.
4. **Logging**: log every outgoing request (method + URL) and every error (status + message) to console. Do not log the API key or request body.

### 4.5 Store pattern (signal state)
Each feature has a `.store.ts` file:

```ts
export class UsersListStore {
  readonly users = signal<PagedResult<UserResponse> | null>(null);
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly searchQuery = signal('');
  readonly page = signal(1);

  constructor(private api: UsersApi) {}

  load = async () => { ... };
  search = (q: string) => { ... };
  nextPage = () => { ... };
  prevPage = () => { ... };
}
```

**Rule:** All mutable state lives in signals. Components call store methods and bind to signals via `toSignal` or direct signal references in templates.

---

## 5. Feature layer (step-by-step)

### 5.1 Users list page (`features/users/users-list/`)
**Smart component** — owns `UsersListStore`.

Template binds:
- `users()` signal → pass to `UserTable` dumb component.
- `loading()` → show `LoadingSpinner`.
- `error()` → show `ErrorBanner`.
- `searchQuery()` → bind to search input, debounce 300ms.

Actions:
- On init: load page 1.
- On search input: update `searchQuery`, reload.
- On page change: update `page`, reload.
- On delete click: open `ConfirmDialog`, on confirm call `deleteUser`, reload on success.

### 5.2 User detail page (`features/users/user-detail/`)
**Smart component** — owns `UserDetailStore`.

Route param `:id` triggers `getUser(id)`.
Template binds user fields to `UserCard` dumb component.
Shows "Edit" and "Delete" buttons (navigate to form, or call delete).

### 5.3 User form page (`features/users/user-form/`)
**Smart component** — owns `UserFormStore`. Used for both create and edit.

Route: `/users/new` (create) or `/users/:id/edit` (edit).

Uses **Signal-based form** (Angular 17+ `form signal` or custom signal form). Fields: firstName, lastName, email.

Validation rules (client-side, mirror backend):
- firstName: required, 1-100 chars
- lastName: required, 1-100 chars
- email: required, valid email format, max 254

On submit:
- Generate idempotency key (UUID) for create.
- For edit: no idempotency key needed (PUT is naturally idempotent).
- Call API, on success navigate back to list or detail.
- On 409 (conflict): show "email already exists" error.
- On 422: show "idempotency conflict — please retry" error.
- On 429: show rate-limit message with Retry-After.

### 5.4 Feature routes (`features/users/users.feature.ts`)
```ts
export const usersRoutes: Routes = [
  { path: '', component: UsersListComponent },
  { path: 'new', component: UserFormComponent },
  { path: ':id', component: UserDetailComponent },
  { path: ':id/edit', component: UserFormComponent },
];
```

---

## 6. Shared/dumb components (`features/users/shared/`)

Each is `@Component({ standalone: true, changeDetection: ChangeDetectionStrategy.OnPush })`.

| Component | Inputs | Outputs | Purpose |
|-----------|--------|---------|---------|
| `UserTable` | `users: UserResponse[]`, `loading: boolean` | `edit`, `delete` | Renders rows |
| `UserCard` | `user: UserResponse` | none | Single user display |
| `UserFormFields` | `form: FormGroup` / signal form | none | Input fields only |
| `ErrorBanner` | `error: string \| null` | `dismiss` | Show API error |
| `LoadingSpinner` | `visible: boolean` | none | Inline spinner |
| `ConfirmDialog` | `message: string` | `confirm`, `cancel` | Delete confirmation |

**Rule:** Dumb components never inject services. They only react to inputs and emit outputs.

---

## 7. Exception handling & retry strategy

### Frontend error classes (`src/app/core/errors/api-error.model.ts`)
```ts
export class ApiError extends Error {
  constructor(
    public status: number,
    public title: string,
    public detail: string,
    public errors?: Record<string, string[]>,
    public traceId?: string
  ) { super(title); }
}
```

### Retry rules
- **Network failure / 5xx**: retry up to 3 times with 1s, 2s, 4s backoff.
- **429**: respect `Retry-After` header, retry once after that delay. Show user a message.
- **400, 401, 404, 409, 422**: **never retry**. Show the error to the user.
- **422 (idempotency conflict)**: show specific message: "This request was already processed with different data. Please refresh and try again."

### Unsubscribe rule
Because we use `toSignal` and the `async` pipe, **no manual `.subscribe()` calls exist in components**. This eliminates memory leaks by design. If a subscription is absolutely necessary, store it in a `Subscription` array and unsubscribe in `ngOnDestroy`.

---

## 8. Logging

Centralized logging service (`src/app/core/logging/app-logger.ts`):

```ts
@Injectable({ providedIn: 'root' })
export class AppLogger {
  log(message: string, context?: Record<string, unknown>): void;
  error(message: string, error?: unknown, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
}
```

**Rules:**
- Log all API errors with status, traceId, and URL.
- Log user actions (create, update, delete) with user ID.
- Never log the API key, passwords, or full request bodies.
- Use console in dev; in prod, the logger can be swapped to an HTTP endpoint without changing components.

---

## 9. Idempotency in the UI

- When creating a user, generate a UUID v4 as the `Idempotency-Key`.
- Store the key in the form store.
- If the user clicks "Create" twice quickly, the same key is sent both times — the API replays the response, no duplicate user.
- If the user modifies the payload and resubmits, generate a new key (avoids 422).
- Display a success toast/banner after successful create.

---

## 10. Rate-limit awareness in the UI

- On 429 response, show: "Too many requests. Please wait {retryAfter} seconds before trying again."
- Disable the submit button for that duration.
- Do not auto-retry 429 more than once.

---

## 11. Unit testing strategy

**Rule: Every component gets a `.spec.ts` file.**

### Test categories per component:

| Component | Tests to write |
|-----------|---------------|
| `UsersListComponent` | loads users on init, handles error, handles loading state, search updates results, pagination, delete confirms and reloads |
| `UserDetailComponent` | loads user by ID, shows 404 when missing, navigate to edit |
| `UserFormComponent` | validates required fields, submits create with idempotency key, submits edit without idempotency key, shows 409 error, shows 429 rate-limit message |
| `UserTable` (dumb) | renders rows, emits edit/delete events with correct user ID |
| `UserFormFields` (dumb) | renders inputs, binds form values |
| `ErrorBanner` (dumb) | shows error text, emits dismiss |
| `ConfirmDialog` (dumb) | emits confirm/cancel |

### Testing utilities
- Use `provideMockStore` or real signal stores (stores are plain classes, easy to instantiate).
- Mock `UsersApi` with `jest.fn()` or `jest.spyOn()` returning `of()` or `throwError()`.
- Use `render()` from `@angular/core/testing` with `imports: [Component]`.
- Test templates by querying `debugElement` or `fixture.nativeElement`.

**Rule:** No test should make real HTTP calls. All API interactions are mocked.

---

## 12. Build & run commands

```bash
# Create workspace
ng new user-app --directory . --routing --style css --ssr false --skip-tests false --package-manager npm

# Install (if not already)
npm install

# Serve (dev)
ng serve

# Build (prod)
ng build

# Run tests
ng test --watch=false --browsers=ChromeHeadless
```

---

## 13. Definition of done

- [ ] Angular app compiles with `ng build --configuration production`
- [ ] `ng test --watch=false` passes (all component tests)
- [ ] All 5 API endpoints are callable from the UI
- [ ] Create includes `X-Api-Key` and `Idempotency-Key` headers
- [ ] Edit and Delete include `X-Api-Key` header
- [ ] 400 validation errors are shown field-by-field
- [ ] 409 conflict is shown as "email already exists"
- [ ] 429 rate limit is shown with retry-after message
- [ ] 404 is shown as "user not found"
- [ ] Loading states are shown during all async operations
- [ ] No manual `.subscribe()` in any component
- [ ] Every component has a corresponding `.spec.ts`
- [ ] Dumb components contain no service injection
- [ ] Signal-based state management throughout

---

## 14. What NOT to do (anti-patterns to avoid)

- ❌ Do not use Observables in components; convert to signals immediately.
- ❌ Do not call `.subscribe()` in components.
- ❌ Do not hardcode the API key inside components.
- ❌ Do not retry on 400/401/404/409/422.
- ❌ Do not log the API key or request bodies.
- ❌ Do not use `ChangeDetectionStrategy.Default` — use `OnPush` everywhere.
- ❌ Do not put API logic inside dumb components.
- ❌ Do not use `ngOnInit` for async data loading if a store method can be called from the template or router resolver.
- ❌ Do not add UI libraries (Bootstrap, Material, etc.) — keep CSS minimal and custom.

---

End of plan. Any AI model following steps 1–14 will produce the same SPA.