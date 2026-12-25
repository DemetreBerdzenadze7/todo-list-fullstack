# Todos

A full-stack todo app with authentication: a **Next.js** frontend and an **Express + MongoDB** REST API.
Every user signs up, signs in and manages only their own tasks.

**Live demo:** [todo-list-fullstack-five.vercel.app](https://todo-list-fullstack-five.vercel.app)

![Home page](docs/screenshots/home.png)

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Sign in page" width="64%" />
  &nbsp;
  <img src="docs/screenshots/mobile.png" alt="Mobile view" width="22%" />
</p>

<p align="center">
  <img src="docs/screenshots/forgot-password.png" alt="Forgot password page" width="48%" />
  &nbsp;
  <img src="docs/screenshots/reset-password.png" alt="Reset password page" width="48%" />
</p>

## Features

- **Authentication:** sign up, sign in and sign out. Passwords are hashed with bcrypt, the API is protected with JWT, and the home page redirects to sign in when there is no session.
- **Password reset by email:** "Forgot password?" sends a 6-digit code to the user's email. The code works once and expires in 10 minutes.
- **Todos (full CRUD):** add, edit inline (Enter or the save button), mark as done and delete.
- **Filters and progress:** All / Active / Completed, with a progress bar and counters.
- **Private data:** every request is checked on the server. A user can't read, change or delete someone else's todos.
- **Loading states:** a page skeleton while data loads and spinners on every button. Buttons are disabled while a request is running, so nothing is sent twice.
- **Clear errors:** messages from the API ("Email already exists!", "Todo not found!" and so on) are shown in the UI, with a general fallback when the server can't be reached.
- **Local time:** dates and times are formatted in the browser, in the user's own time zone ("Today, 18:46").
- **Responsive:** mobile-first layout for phone, tablet and desktop.
- **Tested:** unit, component, API and end-to-end tests (see [Testing](#testing)).

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, NextAuth.js 4, axios |
| Backend | Node.js, Express 5, MongoDB Atlas, Mongoose 9, jsonwebtoken, bcrypt, cors, morgan |
| Email | Brevo HTTP API |
| Testing | Vitest, React Testing Library, Playwright |
| Hosting | Vercel (frontend), Render (backend) |

## How authentication works

1. The sign-in form sends the email and password to NextAuth (Credentials provider).
2. NextAuth's `authorize` calls the Express API (`POST /api/users/signIn`). Express checks the password with bcrypt and returns a JWT.
3. NextAuth stores that JWT in its own encrypted session cookie. Server components read it with `getServerSession`.
4. Every request to the todos API sends it as `Authorization: Bearer <token>`. The Express `auth` middleware verifies it and takes the user id from the token, never from the request body.
5. `proxy.ts` (Next.js 16's name for middleware) redirects to `/sign-in` when there is no session.

## How password reset works

1. The user enters their email on `/forgot-password`. The API deletes that user's old codes, saves a new 6-digit code that is valid for 10 minutes and emails it.
2. On `/reset-password` the user enters the email, the code and a new password.
3. The API finds the user by email and checks that the code is theirs and hasn't expired. It then hashes the new password with bcrypt and deletes the code, so it can't be used again.

Emails go through Brevo's HTTP API instead of SMTP, because Render blocks the SMTP ports on free web services.

## API

Base URL: `http://localhost:5001/api`

| Method | Route | Auth | Description | Responses |
|---|---|---|---|---|
| POST | `/users` | – | Sign up | 201, 400, 409 |
| POST | `/users/signIn` | – | Sign in, returns `{ token, user }` | 200, 400, 404 |
| POST | `/users/forgot-password` | – | Email a reset code `{ email }` | 200, 400, 404 |
| POST | `/users/reset-password` | – | Set a new password `{ email, otpCode, newPassword }` | 200, 400, 404 |
| GET | `/todos` | Bearer | The signed-in user's todos | 200, 401 |
| POST | `/todos` | Bearer | Create a todo `{ task }` | 201, 400, 401 |
| PATCH | `/todos/:id` | Bearer | Update `{ task?, completed? }` | 200, 400, 401, 404 |
| DELETE | `/todos/:id` | Bearer | Delete a todo | 200, 400, 401, 404 |

Every error from these routes has the same shape, `{ "message": "..." }`. A global error middleware maps errors to status codes: duplicate email → 409, validation → 400, invalid id → 400, invalid or expired token → 401, anything unexpected → 500.

## Project structure

```
todos/
├── back/                    Express REST API
│   ├── controllers/         route handlers (users, todos)
│   ├── middlewares/         auth (JWT) and global error handling
│   ├── models/              Mongoose schemas (User, Todo, OtpCode)
│   ├── routes/
│   ├── scripts/             cleanup of E2E test data
│   ├── utils/               email sending (Brevo)
│   ├── app.js               Express app (cors, json, routes, errors)
│   └── server.js            database connection and listen
├── front/                   Next.js app
│   ├── app/                 pages (/, /sign-in, /sign-up, /forgot-password,
│   │                        /reset-password) and the NextAuth route
│   ├── components/          auth, todos and shared UI components
│   ├── lib/                 hooks and helpers (errors, dates, filter)
│   ├── types/
│   ├── proxy.ts             protects the home page
│   └── __tests__/           unit, component and E2E tests
└── docs/screenshots/
```

## Getting started

**You need:** Node.js 24 and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

### 1. Backend

```bash
cd back
npm install
cp .env.example .env      # then fill in the values
npm run start:dev         # http://localhost:5001
```

### 2. Frontend

```bash
cd front
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

Password reset emails need a free [Brevo](https://www.brevo.com) account: put an API key in `BREVO_API_KEY` and a sender address verified in Brevo in `EMAIL_USER`. Everything else works without them.

Generate `JWT_SECRET` and `NEXTAUTH_SECRET` with `openssl rand -base64 32`. Each variable is explained in the two `.env.example` files.

## Testing

All commands run from `front/`.

| Command | What it runs |
|---|---|
| `npm test` | Vitest in watch mode |
| `npm run test:run` | 107 unit and component tests, once |
| `npm run test:e2e` | 54 Playwright tests against the real app |

- **Unit tests:** date formatting (today/yesterday, month and year changes), error messages and the hooks.
- **Component tests (React Testing Library):** every form and todo action. They check the exact request sent to the API, the loading states, the error messages and the filters, with axios and the router mocked.
- **API tests (Playwright):** the sign-up, sign-in and todos routes of the Express API and their status codes. This includes invalid and tampered tokens, CORS, and that users can't touch each other's todos.
- **Browser tests (Playwright):** the full user flows in Chromium with the real backend and database, from sign up to sign out. They also check that changes survive a reload, that HTML in a task isn't executed (XSS), and that slow responses show the loading states.

Password reset is covered by component tests only: the E2E tests don't send real emails.

Before the first E2E run, install the browser once with `npx playwright install chromium`. Playwright reuses the dev servers if they are already running, otherwise it starts them. E2E tests create users with `@e2e.test` emails and delete them (and their todos) when the run finishes.

## Author

**Demetre Berdzenadze**: [GitHub](https://github.com/DemetreBerdzenadze7)
