# $ePay

> **Share expenses, not arguments.**

$ePay is a web application for sharing group expenses. Flatmates, friends on a trip, or a team add what they spend, and $ePay works out who owes whom. It also suggests the **fewest payments** needed to settle all debts.

Web Programming course project, 2026.

**GitHub repository:** https://github.com/humaberra/sepay

**Figma design:** https://www.figma.com/design/GIKfDYI2bgpX6moaNnALSj/-ePay-%E2%80%93-UI-Design

**Live demo:** https://sepay-brown.vercel.app (demo account: `ali@demo.sepay` / `SepayDemo2026`; the backend sleeps when idle, so the first request can take up to a minute)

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
        ├── components/      shared UI: Navbar, Avatar, SettingsTab, Modal, Toast, ExpenseForm, balances/, reports/ ...
        ├── pages/           Landing, Login, Register, Dashboard, Create/Join group, Group, Expense form, Profile
        ├── styles/          CSS per module
        └── utils/money.js   money formatting helpers
```

## Getting started

You need **Node.js 20+** and a **MongoDB** database: either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or MongoDB installed on your computer.

Open two terminals: one for the backend, one for the frontend.

**1. Backend** (runs on `http://localhost:5000`)
```bash
cd server
npm install
cp .env.example .env
npm run dev
```
Fill in `server/.env`:
- `MONGODB_URI`: your MongoDB connection string. With a local MongoDB use `mongodb://127.0.0.1:27017/sepay`; with Atlas use the `mongodb+srv://...` string from the Atlas "Connect" dialog. **Never commit this to GitHub.**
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

## Module A: Users, authentication and groups (Hüma Berra Kolukısa)

**What it does**
- **Register and log in** (`routes/auth.routes.js`): passwords are hashed with **bcryptjs** (10 salt rounds) and never sent back to the client. Emails are unique and stored in lowercase. Passwords need at least 8 characters. Both endpoints return `{ token, user }`.
- **JWT authentication** (`middleware/auth.js`): the token is valid for 7 days. `requireAuth` reads the `Authorization: Bearer` header, checks the token and puts the user in `req.user`. A missing or invalid token returns `401`.
- **Profile** (`routes/users.routes.js`): change your name and avatar color (`#RRGGBB`). Changing the password needs the current password first.
- **Groups** (`routes/groups.routes.js`): create a group (Home, Trip, Project, Other), list your groups, edit the name, description and type.
- **Invite codes:** every group gets a random 6-character code. Characters that are easy to mix up (`0/O`, `1/I`) are left out, and the code is checked to be unique. Anyone with the code can join from "Join a group".
- **Leave and delete:** members can leave a group. The creator cannot leave, but can delete the group, which also deletes its expenses and settlements.
- **Membership check** (`middleware/membership.js`): `requireGroupMember` makes sure only members can see or change a group (`403` otherwise). Modules B and C use the same middleware for their group endpoints.

**Design decisions**
- **One central error handler:** routes only `throw httpError(status, message)`. Express 5 passes errors from async routes to the handler automatically, so the routes stay short and every error has the same `{ error }` shape. Mongoose validation and invalid id errors become `400`.
- **Public user fields only:** `toPublicUser()` returns `{ id, name, email, avatarColor }`, so the password hash can never leak into an API response.
- **Login stays after a refresh:** the token and user are kept in `localStorage`. `AuthContext` (with `useReducer`) shares the logged-in user with every page, and `ProtectedRoute` sends logged-out visitors to `/login`.
- **One API helper:** `api/client.js` adds the token to every request and turns server errors into JavaScript errors, so every page handles errors the same way.

**Frontend:** Login and Register pages with form validation, Navbar with avatar, Create Group and Join Group pages, the group Settings tab (members, invite code with a copy button, edit group, leave or delete) and the Profile page (name, avatar color, password change).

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

## Module C: Balances, settlements, reports and dashboard (Berra Ceyda Umutlu)

**What it does**
- **Balances** (`services/balance.service.js`): for each member, `balance = paid − share + sent − received`. A positive balance means the member should receive money, a negative balance means they owe money. Balances are **calculated on every request and never stored**, so they are always in sync with expenses and payments.
- **Debt simplification** (`services/simplify.js`): a greedy algorithm. In each step the member who owes the most pays the member who is owed the most, as much as possible. This needs at most **n − 1 payments** for n members. Ties are sorted by user id, so the result is always the same. The Balances tab also shows how many payments would be needed *without* simplification, so the saving is visible.
- **Settlements** (`models/Settlement.js`, `routes/balances.routes.js`): "Mark as paid" records a payment `{ from, to, amount, date }`. The API checks that both people are group members, that they are different people, and that the amount is a positive whole number of kuruş. The group page lists the payment history, newest first.
- **Reports** (`services/report.service.js`): spending by category (with percentages), by month and by member. Months are counted in Turkish time (Europe/Istanbul), and months with no spending are shown as 0, so the chart has no gaps.
- **Dashboard** (`routes/dashboard.routes.js`): your total "to receive", "to pay" and net balance across all groups, each group with your balance in it, and your 5 most recent expenses. It loads all expenses and all settlements with one query each, not one query per group.

**Design decisions**
- **No stored balances:** storing them would mean updating them on every add, edit and delete, and one missed update would make them wrong forever. Calculating them from the data is always correct.
- **Former members** who left a group still appear in the balances if they still owe or are owed money, so no debt silently disappears.
- **Charts without a library:** the category and monthly bars are plain CSS, which keeps the bundle small.
- **Unit tests** (`server/test/balance.test.js`, run with `npm test`): 10 tests, including the example from the proposal (3 people → 2 payments) and 200 random groups that must always end with every balance at 0.

**Frontend:** Dashboard page with summary cards and group cards, the Balances tab (member balances, suggested payments with a confirm step before "Mark as paid", payment history) and the Reports tab (category and monthly bar charts, spending per member).

## Deployment

| Part | Platform |
|---|---|
| Frontend | Vercel: https://sepay-brown.vercel.app |
| Backend | Render web service (root `server`, `npm install`, `npm start`, health check `/api/health`) |
| Database | MongoDB Atlas |

`client/vercel.json` forwards every `/api/...` request to the Render backend and sends all other paths to `index.html`, so React Router pages also work after a refresh. Because the browser only talks to the Vercel address, no CORS setup is needed in production. The secrets (`MONGODB_URI`, `JWT_SECRET`) are set in Render's environment settings, never in the repository.

> The backend uses Render's free plan, which sleeps after a period without requests. The first request after that can take about a minute.

## Team conventions

- **Money:** always integer kuruş in the database and the API. Divide by 100 only when displaying.
- **Errors:** throw `httpError(status, 'message')` from `utils/httpError.js`. Express 5 sends errors from async routes to the central error handler, so no `try/catch` is needed.
- **Auth middleware:** `requireAuth` puts the user in `req.user` (`id` is a string). `requireGroupMember` checks membership and puts the group in `req.group`. For routes without a group id, use `loadGroupAsMember(groupId, userId)`.
- **Frontend:** use `useAuth()` for the logged-in user and `api` from `api/client.js` for requests (the token is added automatically).
- **Git flow:** no direct pushes to `main`. Every task gets its own branch and a Pull Request. Review rotation: Hüma → Azra, Azra → Berra Ceyda, Berra Ceyda → Hüma.
