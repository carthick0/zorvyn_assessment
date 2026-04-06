# Finance Data Processing and Access Control Backend

A clean Node.js/Express/SQLite backend for a finance dashboard with role-based access control.

## Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js (CommonJS) |
| Framework | Express 5 |
| Database | SQLite via `better-sqlite3` |
| Auth | JWT (`jsonwebtoken`) |
| Password hashing | `bcryptjs` |
| Validation | `express-validator` |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env file and adjust if needed (defaults work out of the box)
cp .env.example .env

# 3. Seed the database with three demo accounts
npm run seed

# 4. Start the server
npm start
#  → http://localhost:3000
```

---

## Demo Accounts

| Email | Password | Role |
|---|---|---|
| admin@finance.local | admin1234 | admin |
| jane@finance.local | analyst123 | analyst |
| bob@finance.local | viewer123 | viewer |

---

## Project Structure

```
src/
  db/
    database.js     ← SQLite connection + schema setup
    seed.js         ← one-time seed for demo accounts
  middleware/
    auth.js         ← JWT verify + role-based authorize()
  routes/
    auth.js         ← POST /api/auth/register|login
    users.js        ← CRUD on users (admin only)
    records.js      ← financial records CRUD (role-gated)
    dashboard.js    ← summary/analytics endpoints
  utils/
    helpers.js      ← validate() and asyncHandler()
  index.js          ← server entry point
```

---

## API Reference

### Auth

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/auth/register` | `name, email, password` | Create a viewer account |
| POST | `/api/auth/login` | `email, password` | Get a JWT token |

### Users *(admin only)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List users. Filter with `?role=` or `?active=true` |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Create user with specific role |
| PATCH | `/api/users/:id` | Update name, role, or active status |
| DELETE | `/api/users/:id` | Deactivate a user (soft delete) |

### Financial Records

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/records` | all | List records. Filters: `type, category, from, to, page, limit` |
| GET | `/api/records/:id` | all | Get one record |
| POST | `/api/records` | analyst, admin | Create a record |
| PUT | `/api/records/:id` | analyst, admin | Replace a record |
| PATCH | `/api/records/:id` | analyst, admin | Partial update |
| DELETE | `/api/records/:id` | admin | Soft delete |

Record fields: `amount (number)`, `type (income|expense)`, `category (string)`, `date (YYYY-MM-DD)`, `notes (optional)`

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/summary` | Total income, expenses, net balance |
| GET | `/api/dashboard/by-category` | Totals grouped by category and type |
| GET | `/api/dashboard/trends` | Monthly totals, last 12 months by default. Use `?months=6` to adjust. |
| GET | `/api/dashboard/recent` | Last 10 transactions |

---

## Role Permissions Summary

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| Login / register | ✓ | ✓ | ✓ |
| Read records | ✓ | ✓ | ✓ |
| Read dashboard | ✓ | ✓ | ✓ |
| Create / update records | — | ✓ | ✓ |
| Delete records | — | — | ✓ |
| Manage users | — | — | ✓ |

---

## Using the API

```bash
# 1. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.local","password":"admin1234"}'

# 2. Use the returned token in subsequent requests
TOKEN="<paste token here>"

# 3. Create a record
curl -X POST http://localhost:3000/api/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount":1500,"type":"income","category":"Salary","date":"2025-04-01"}'

# 4. View the dashboard summary
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer $TOKEN"
```

---

## Assumptions and Design Notes

- **Self-registration** always assigns the `viewer` role. Admins use `POST /api/users` to create accounts with elevated roles.
- **Soft deletes**: records and deactivated users are hidden from queries but kept in the database for audit purposes.
- **JWT expiry** defaults to 7 days and is configurable via `JWT_EXPIRES_IN` in `.env`.
- **SQLite** is used for simplicity. The schema is straightforward to port to PostgreSQL if needed — just swap the driver and adjust the date functions.
- **No rate limiting** is included to keep the setup minimal, but it would be straightforward to add with the `express-rate-limit` package.
- **Passwords** are hashed with bcrypt (cost factor 10). The plain-text passwords in the seed file are only for demo use; in a real setup you'd never store or log them.
