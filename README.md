# Talkisam backend

Express API backed by MongoDB.

## Setup

1. Install Node.js.
2. Set the values in `.env` (see `.env.example`). Generate `JWT_SECRET` with:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

   `PORT` defaults to `5000`, and `CLIENT_ORIGIN` defaults to
   `http://localhost:5173`. Use comma-separated frontend origins when deploying.
3. Install dependencies and start the API:

   ```sh
   npm install
   npm run dev
   ```

Use `npm start` to run without watch mode.

The API waits for MongoDB to connect before it starts listening. Check
`http://localhost:5000/api/health` for the API and database connection status.

## Seed the super admin

Set `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, and `SUPER_ADMIN_PASSWORD` in
`.env`, then run:

```sh
npm run seed:super-admin
```

The script hashes the password before saving it. It is safe to rerun: an
existing super-admin account is left unchanged, and an email already assigned
to another role causes the seed to stop without changing that account. The
password must be at least 12 characters.

The Mongoose model is named `Admin` and supports both `super_admin` and
`admin` roles. Documents are stored in the `admins` collection.

## Authentication

- `POST /api/auth/login` accepts `{ "email": "...", "password": "..." }`.
  The JWT is returned only as an HTTP-only cookie; the response contains the
  public user profile.
- `GET /api/auth/me` returns the authenticated user.
- `POST /api/auth/logout` clears the cookie.
- `GET /api/admins` returns the admin list and requires a super-admin session.
- `POST /api/admins` creates an admin and requires a super-admin session.
  Supply `{ "name": "...", "email": "...", "password": "..." }`.

Set `NODE_ENV=production` on Render so the cookie is Secure and uses
`SameSite=None` for a separately hosted Vercel frontend and Render API; local
development uses `SameSite=Lax`. Keep the same strong `JWT_SECRET` configured
privately in each backend environment. Never commit `.env` or use the example
secret in production.

For deployment, set `CLIENT_ORIGIN` to the frontend's Vercel origin and set the
frontend's `VITE_API_URL` to this backend's origin.
