# Full Stack Software Engineering Repository

A backend application built with **NestJS, TypeScript, MongoDB and Mongoose**. This project provides community management, user registration, authentication, membership management and role-based authorization.

## Features

- User registration and login.
- Password hashing using bcrypt.
- JWT access tokens with a 15-minute expiry.
- Refresh tokens with a 7-day expiry and token rotation.
- Refresh tokens stored securely as HTTP-only cookies.
- Logout and refresh-token revocation.
- Global JWT authentication guard.
- Public routes using the `@Public()` decorator.
- Current authenticated user using `@CurrentUser()`.
- MongoDB persistence using Mongoose.
- Community creation and membership management.
- Automatic assignment of community administrator role to the creator.
- Community role-based authorization.
- Only community administrators can update their communities.
- Request validation using DTOs and class-validator.

## Technologies

- Node.js
- NestJS
- TypeScript
- MongoDB
- Mongoose
- Passport JWT
- bcrypt
- class-validator
- class-transformer
- cookie-parser
- Jest

## Requirements

- Node.js 18 or later.
- npm.
- MongoDB 8 or a compatible MongoDB deployment.

## Installation

Clone the repository:

```bash
git clone git@github.com:Giggs254/full-stack-software-engineering-repository.git
cd full-stack-software-engineering
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/full_stack_software_engineering
PORT=3000
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

Use different, securely generated values for the JWT secrets. Never commit `.env` to GitHub.

## Running the Application

Start MongoDB before running the application.

Development mode:

```bash
npm run start:dev
```

Production build:

```bash
npm run build
npm run start:prod
```

The API runs at:

`http://localhost:3000`

## Authentication Endpoints

Base route: `/api/auth`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/register` | Register a user | Public |
| POST | `/login` | Authenticate a user | Public |
| POST | `/refresh` | Rotate refresh token | Public |
| POST | `/logout` | End refresh session | Public |

Registration example:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

Login example:

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

Successful registration and login return an access token. The refresh token is issued through an HTTP-only cookie.

## Community Endpoints

Base route: `/api/communities`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | List communities | Public |
| GET | `/:id` | Get a community | Public |
| POST | `/` | Create a community | Authenticated |
| POST | `/:id/members` | Join a community | Authenticated |
| PATCH | `/:id` | Update a community | Community administrator |

The authenticated user is automatically used as the creator when creating a community. The creator receives the administrator role.

Community creation example:

```json
{
  "name": "Technology Hub",
  "description": "A community for technology enthusiasts.",
  "type": "Technology"
}
```

Community membership example:

```json
{}
```

The authenticated user is automatically identified when joining.

Community update example:

```json
{
  "description": "An updated community description."
}
```

Only a user with the administrator role for that community can perform the update.

## Users Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/users` | Create a user | Authenticated |
| GET | `/api/users/:id` | Retrieve a user | Authenticated |

## Authorization

The application uses a global JWT authentication guard to protect routes by default.

- `@Public()` marks routes that do not require authentication.
- `@CurrentUser()` provides the authenticated user.
- `CommunityRolesGuard` checks membership roles.
- `@CommunityRoles()` specifies the roles allowed to perform an action.

Only community administrators can update their communities.

## Validation and Error Handling

The application uses a global validation pipe with:

- Whitelisted request properties.
- Rejection of unexpected properties.
- Automatic DTO transformation.
- MongoDB ObjectId validation.
- Duplicate-key error handling.

Common HTTP responses include:

- `200` – Successful request.
- `201` – Resource created.
- `400` – Invalid request.
- `401` – Authentication required or invalid credentials.
- `403` – Insufficient permissions.
- `404` – Resource not found.
- `409` – Duplicate resource or conflicting data.

## Testing

Run unit tests:

```bash
npm test
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Check TypeScript:

```bash
npx tsc --noEmit
```

Build the application:

```bash
npm run build
```

## Security Notes

- Passwords are hashed using bcrypt and are never stored as plaintext.
- Password hashes and refresh-token hashes are excluded from normal user queries.
- Access tokens expire after 15 minutes.
- Refresh tokens expire after 7 days and are rotated.
- Refresh tokens are issued in HTTP-only cookies.
- Protected routes require valid authentication.
- Community updates require administrator authorization.
- Environment secrets must not be committed to version control.

## License

This project is developed as part of a Full Stack Software Engineering learning programme.
