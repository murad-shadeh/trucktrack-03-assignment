# TruckTrack: Login and Register

The complete sign-in feature for **TruckTrack**, a truck tracking and delivery platform: **Register, Login, Forgot password and Reset password**, from the Angular pages through the ASP.NET Core API to PostgreSQL.

New users sign up as **drivers** and land on their protected **My trips** page, which shows their name and a Logout button.

> Built by **Murad Dabbous** as the final assignment of the Dalil Academy full-stack program, inside TruckTrack (the Group 3 final project).

---

## Screenshots

| Register                                                       | Validation errors                                                                                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Register](docs/screenshots/auth/01-register.png)             | ![Register validation](docs/screenshots/auth/02-register-validation.png)                                                                                                              |
| **Login**                                                      | **Forgot password**                                                                                                                                                                   |
| ![Login](docs/screenshots/auth/03-login.png)                   | ![Forgot password](docs/screenshots/auth/04-forgot-password.png)                                                                                                                      |
| **Reset password**                                             | **Mobile (375 px)**                                                                                                                                                                   |
| ![Reset password](docs/screenshots/auth/05-reset-password.png) | <img src="docs/screenshots/auth/06-register-mobile.png" width="180" alt="Register on mobile"> <img src="docs/screenshots/auth/07-login-mobile.png" width="180" alt="Login on mobile"> |

---

## Features

### Register

- Full name, email, phone number, password and confirm password.
- Validated on **both sides**: required fields, valid email, password of **at least 8 characters**, and matching passwords (Angular reactive forms + FluentValidation).
- **Duplicate email** is rejected with a clear message (`409 Conflict`).
- The password is hashed with **BCrypt** before saving. It is never stored or returned in plain text.
- The role is always **Driver**, set by the server, so nobody can register as an admin.
- After success the user goes to Login with a success message and the email filled in.

### Login

- Email and password are checked against the database.
- The same message for a wrong email and a wrong password: **"Invalid email or password."**
- Returns a **JWT**. The token is kept in `localStorage`, so the user **stays signed in after a refresh**.
- Redirects drivers to **My trips** (the protected page).

### Forgot and reset password

- The user enters an email and gets a **reset link by email** (MailKit, tested with smtp4dev).
- The **same message is shown whether or not the email is registered**, so the page can't be used to find accounts.
- The link **expires after 15 minutes** and **works only once**.
- Only a **SHA-256 hash** of the token is stored, never the token itself.
- The new password follows the same rules as Register and is hashed with BCrypt.

### Logout and protection

- **Logout** removes the token and returns to Login.
- **Route guard:** opening `/my-trips` without signing in redirects to Login.
- **API protection:** requests without a valid token get **401 Unauthorized**.

### Design

- Matches TruckTrack's identity: the name and truck logo, navy and brand blue `#1245FF`, **Poppins** for headings and **Roboto** for text.
- One shared stylesheet for all four pages, so inputs, buttons, spacing and messages look the same everywhere.
- Every input has a visible label, passwords are hidden by default (with a Show/Hide toggle), each error appears under its own field, and the submit button shows a loading state.
- **Responsive:** a split layout on desktop (1440 px) and a stacked layout on mobile (375 px).

---

## Technologies

| Layer        | Stack                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------- |
| **Frontend** | Angular 22 (standalone components, signals, reactive forms, route guards, HTTP interceptor) |
| **Backend**  | ASP.NET Core Web API (.NET 10), Entity Framework Core, FluentValidation                     |
| **Database** | PostgreSQL (Npgsql)                                                                         |
| **Security** | JWT bearer authentication, BCrypt password hashing, SHA-256 reset tokens                    |
| **Email**    | MailKit, with [smtp4dev](https://github.com/rnwood/smtp4dev) as a local test inbox          |

---

## API endpoints

| Method | Endpoint                                | Auth    | Result                                                                           |
| ------ | --------------------------------------- | ------- | -------------------------------------------------------------------------------- |
| `POST` | `/api/auth/register`                    | Public  | `201` account created · `400` validation errors · `409` email already registered |
| `POST` | `/api/auth/login`                       | Public  | `200` token · `401` invalid email or password                                    |
| `POST` | `/api/auth/forgot-password`             | Public  | `200` the same message for any email                                             |
| `POST` | `/api/auth/reset-password`              | Public  | `204` password changed · `400` invalid or expired link                           |
| `GET`  | `/api/my-trips` and the rest of the API | **JWT** | `401` without a valid token                                                      |

All endpoints are documented in Swagger at `https://localhost:7025/index.html`.

---

## Environment variables

Secrets are **not** in the repository. Set them with .NET **user secrets** (recommended for development) or as environment variables. The names are below. All settings are listed in [`appsettings.Example.json`](backend/TruckTrack.API/appsettings.Example.json).

| Setting (user secrets)                | Environment variable                   | Required | What it is                                                        |
| ------------------------------------- | -------------------------------------- | -------- | ----------------------------------------------------------------- |
| `ConnectionStrings:DefaultConnection` | `ConnectionStrings__DefaultConnection` | ✅       | PostgreSQL connection string                                      |
| `Jwt:Key`                             | `Jwt__Key`                             | ✅       | Secret used to sign tokens (at least 32 characters)               |
| `Email:Host`                          | `Email__Host`                          |          | SMTP server (default `localhost` for smtp4dev)                    |
| `Email:Port`                          | `Email__Port`                          |          | SMTP port (default `25`)                                          |
| `Email:Username`                      | `Email__Username`                      |          | SMTP user (empty for smtp4dev)                                    |
| `Email:Password`                      | `Email__Password`                      |          | SMTP password (empty for smtp4dev)                                |
| `Email:FromAddress`                   | `Email__FromAddress`                   |          | Sender address of the reset email                                 |
| `Email:FrontendBaseUrl`               | `Email__FrontendBaseUrl`               |          | Base URL used in the reset link (default `http://localhost:4200`) |

---

## Getting started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) (LTS) and the Angular CLI: `npm install -g @angular/cli`
- [PostgreSQL](https://www.postgresql.org/download/)
- smtp4dev: `dotnet tool install -g Rnwood.Smtp4dev`
- EF Core tools: `dotnet tool install -g dotnet-ef` (not needed if you use Visual Studio's Package Manager Console)

### 1. Clone

```bash
git clone https://github.com/murad-shadeh/trucktrack-03-assignment.git
cd trucktrack-03-assignment
```

### 2. Set the secrets

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=TruckTrackAuthDB;Username=postgres;Password=YOUR_PASSWORD" --project backend/TruckTrack.API
dotnet user-secrets set "Jwt:Key" "YOUR_RANDOM_KEY_OF_AT_LEAST_32_CHARACTERS" --project backend/TruckTrack.API
```

### 3. Create the database

```bash
dotnet ef database update --project backend/TruckTrack.Infra --startup-project backend/TruckTrack.API
```

Or, in Visual Studio's **Package Manager Console** (default project `TruckTrack.Infra`): `Update-Database`.

Demo data (roles, users, trucks and trips) is seeded automatically the first time the API starts.

### 4. Start the test inbox

```bash
smtp4dev
```

Open `http://localhost:5000` to read the reset emails.

### 5. Run the backend

```bash
dotnet run --project backend/TruckTrack.API --launch-profile https
```

The API runs at `https://localhost:7025`, and Swagger at `https://localhost:7025/index.html`.

### 6. Run the frontend

```bash
cd frontend
npm install
ng serve -o
```

The app opens at `http://localhost:4200`. Go to **`/register`** to create an account.

---

## Try it

1. **Register** at `/register` with your own test details. You land on Login with a success message.
2. **Log in** with the new account. You land on **My trips**, with your name in the navbar.
3. Press **F5**. You stay signed in.
4. **Log out** from the user menu, then open `/my-trips` again. You are sent back to Login.
5. On Login, click **Forgot password?**, enter your email, open the email in smtp4dev and follow the link to set a new password.

A seeded account is also available: `driver1@trucktrack.demo` / `Demo123!`.

---

## Project structure (auth feature)

```
backend/
├── TruckTrack.Core/
│   ├── DTOs/Auth.cs                     # request and response records
│   ├── Validators/AuthValidators.cs     # FluentValidation rules
│   ├── Entities/User.cs                 # includes the reset token hash and expiry
│   └── Service/IAuthService.cs, IEmailService.cs
├── TruckTrack.Infra/
│   ├── Service/AuthService.cs           # register, login, forgot, reset
│   ├── Repository/UserRepository.cs
│   └── Email/EmailService.cs            # sends the reset link with MailKit
└── TruckTrack.API/
    └── Controllers/AuthController.cs

frontend/src/app/
├── Pages/auth/
│   ├── auth.css                         # shared design for all four pages
│   ├── register/
│   ├── login/
│   ├── forgot-password/
│   └── reset-password/
└── core/
    ├── services/auth.service.ts         # API calls and the stored session
    ├── guards/role.guard.ts             # protects /my-trips
    └── interceptors/auth.interceptor.ts # adds the token, handles 401
```
