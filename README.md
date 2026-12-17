# $ePay

> **Share expenses, not arguments.**

$ePay is a web application for sharing group expenses. Flatmates, friends on a trip, or a team add what they spend, and $ePay works out who owes whom. It also suggests the **fewest payments** needed to settle all debts.

Web Programming course project, 2026.

**Live demo:** _coming soon_

---

## Team

| Member | Module |
|---|---|
| Hüma Berra Kolukısa | **A:** Users, authentication and groups |
| Azra Ucun | **B:** Expenses, currency conversion and history |
| Berra Ceyda Umutlu | **C:** Balances, settlements, reports and dashboard |

## Features

- **Accounts:** register, log in and edit your profile (JWT authentication, hashed passwords).
- **Groups:** create a group (Home, Trip, Project, Other) and invite friends with a 6-character invite code.
- **Expenses:** add, edit and delete expenses, split equally between the chosen members.
- **Multi-currency:** enter an expense in TRY, EUR, USD or GBP. It is converted to TRY with the live rate from the Frankfurter API, or with a rate you type in.
- **History and filters:** filter expenses by member, category, date range or a search word.
- **Balances:** see how much each member owes or is owed. Balances are calculated live and never stored.
- **Debt simplification:** a greedy algorithm suggests the minimum number of payments. One click on "Mark as paid" records a settlement.
- **Reports:** spending by category, by month and by member.
- **Dashboard:** your total "to receive" and "to pay" across all groups, and your recent expenses.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, plain CSS (CSS variables) |
| Backend | Node.js, Express 5, Mongoose 8 |
| Database | MongoDB Atlas |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| External API | [Frankfurter](https://frankfurter.dev) exchange rates |
| Design | Figma (UI theme and screens) |
| Testing | Node's built-in test runner (`node --test`), REST Client `.http` files |

## Project structure

```
sepay/
├── server/                  Node.js + Express REST API
│   ├── .env.example         example environment file
│   ├── requests.http        manual API tests (Module A and C)
│   ├── expenses.http        manual API tests (Module B)
│   ├── test/                unit tests
│   └── src/
│       ├── index.js         app setup, middleware order, routes, error handler
│       ├── config/db.js     MongoDB connection
│       ├── models/          User, Group, Expense, Settlement
│       ├── middleware/      auth.js (requireAuth), membership.js (requireGroupMember)
│       ├── routes/          one file per feature
│       ├── services/        business logic: split, currency, balances, simplify, reports
│       └── utils/           httpError helper
└── client/                  React + Vite
    └── src/
        ├── api/client.js    one helper for all API calls (api.get/post/put/del)
        ├── context/         AuthContext (the logged-in user)
        ├── components/      shared UI: Navbar, Modal, Toast, ExpenseForm, balances/, reports/ ...
        ├── pages/           Landing, Login, Register, Dashboard, Group, Expense form
        ├── styles/          CSS per module
        └── utils/money.js   money formatting helpers
```

## Getting started

You need **Node.js 20+** and a **MongoDB Atlas** connection string.

Open two terminals: one for the backend, one for the frontend.

**1. Backend** (runs on `http://localhost:5000`)
```bash
cd server
npm install
cp .env.example .env
npm run dev
```
Fill in `server/.env`:
- `MONGODB_URI`: your MongoDB Atlas connection string. **Never commit this to GitHub.**
- `JWT_SECRET`: any long random text.
- `PORT` and `CLIENT_URL`: keep the example values.

Check that it works: http://localhost:5000/api/health

**2. Frontend** (runs on `http://localhost:5173`)
```bash
cd client
npm install
npm run dev
```
Vite forwards every `/api/...` request to port 5000 (see the proxy in `vite.config.js`).

**3. Tests**
```bash
cd server
npm test
```

> **Mac tip:** if port 5000 returns `403` with `Server: AirTunes`, turn off *AirPlay Receiver* in System Settings → General → AirDrop & Handoff.

## API overview

All endpoints start with `/api`. Except register and login, every endpoint needs the header `Authorization: Bearer <token>`. Group endpoints also check that you are a member of the group.

| Method | Endpoint | Description | Module |
|---|---|---|---|
| POST | `/auth/register` | Create an account | A |
| POST | `/auth/login` | Log in and get a token | A |
| GET / PUT | `/users/me` | Get or update your profile | A |
| PUT | `/users/me/password` | Change your password | A |
| GET / POST | `/groups` | List your groups / create a group | A |
| POST | `/groups/join` | Join a group with an invite code | A |
| GET / PUT / DELETE | `/groups/:id` | Group details / update / delete | A |
| POST | `/groups/:id/leave` | Leave a group | A |
| GET | `/groups/:groupId/expenses` | List expenses (filters: `member`, `category`, `from`, `to`, `q`) | B |
| POST | `/groups/:groupId/expenses` | Add an expense | B |
| GET / PUT / DELETE | `/expenses/:id` | Get / edit / delete one expense | B |
| GET | `/groups/:groupId/balances` | Member balances and suggested payments | C |
| GET / POST | `/groups/:groupId/settlements` | Settlement history / record a payment | C |
| GET | `/groups/:groupId/reports` | Spending by category, month and member | C |
| GET | `/dashboard` | Totals across all your groups | C |

Errors always have the same shape: `{ "error": "message" }`.

## Module B: Expenses, currency and history (Azra Ucun)

**What it does**
- Add, edit and delete expenses in a group. Every expense has a description, category, amount, currency, date, payer and participants.
- **Equal split** (`services/splitService.js`): the amount is divided between the participants. Amounts are whole kuruş, so if it does not divide evenly, the leftover kuruş go to the payer (or to the first participant if the payer is not in the split). The shares always add up exactly to the total.
- **Currency conversion** (`services/currencyService.js`): foreign amounts are converted to TRY with the live Frankfurter rate. If the API is down, the user can type the rate manually. The original amount, currency and rate are stored with the expense, so old expenses never change when rates change.
- **History and filters**: the expense list can be filtered by member, category, date range and a search word. The search is case-insensitive and safe against regex injection.

**Design decisions**
- **Money is stored in kuruş (integers)**, not as decimal numbers. 125.50 ₺ is stored as `12550`. This avoids floating-point errors such as `0.1 + 0.2 = 0.30000000000000004`.
- **The model validates itself** (`models/Expense.js`): the category must be in the list, the exchange rate must be greater than 0, and the shares must add up to the total. Invalid data returns `400`.
- **Database index** on `{ group, date }`, so listing a group's expenses by date stays fast.

**Frontend:** landing page, group page with tabs, expense form (with live TRY preview), expense list, filter bar, confirmation modal and toast messages. UI theme and screens are in Figma.

## Team conventions

- **Money:** always integer kuruş in the database and the API. Divide by 100 only when displaying.
- **Errors:** throw `httpError(status, 'message')` from `utils/httpError.js`. Express 5 sends errors from async routes to the central error handler, so no `try/catch` is needed.
- **Auth middleware:** `requireAuth` puts the user in `req.user` (`id` is a string). `requireGroupMember` checks membership and puts the group in `req.group`. For routes without a group id, use `loadGroupAsMember(groupId, userId)`.
- **Frontend:** use `useAuth()` for the logged-in user and `api` from `api/client.js` for requests (the token is added automatically).
- **Git flow:** no direct pushes to `main`. Every task gets its own branch and a Pull Request. Review rotation: Hüma → Azra, Azra → Berra Ceyda, Berra Ceyda → Hüma.
