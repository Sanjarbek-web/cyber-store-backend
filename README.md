# Cyber Store — E-commerce REST API

A backend REST API for an online electronics store, built with **Node.js, Express 5, PostgreSQL and Sequelize**. It covers the full shopping flow: authentication with email OTP verification, product & category management, a shopping cart, addresses, shipping methods, and order checkout with a small **Rate Engine** for price/tariff calculation.

> My first portfolio project. Built to practice clean layering (routes → controllers → models), JWT auth, role-based access, input validation, and transactional database writes.

---

## ✨ Features

- **Auth** — register, email OTP verification, login, logout, refresh token (httpOnly cookie), forgot/reset password
- **Role-based access** — `user` / `admin`, protected with JWT guards (`authToken`, `checkAdmin`)
- **Products** — CRUD + **pagination, search, price filtering and sorting**
- **Categories** — CRUD (admin only)
- **Cart** — add / update quantity / remove / view (per user)
- **Addresses & Shipping** — manage delivery addresses and shipping methods
- **Orders** — checkout that runs inside a **DB transaction**, validates and **decrements stock**, and computes totals via the **Rate Engine** (free shipping over a threshold)
- **Security** — `helmet`, CORS, rate limiting on auth routes, password hashing with `bcrypt`
- **Validation** — request bodies validated with `Joi`
- **Logging** — `winston` (file + console)
- **Docs** — Swagger UI at `/docs`
- **Tests** — unit tests for the Rate Engine using the built-in Node test runner
- **CI** — GitHub Actions workflow that installs deps and runs tests

---

## 🛠 Tech Stack

| Area        | Tools                                   |
| ----------- | --------------------------------------- |
| Runtime     | Node.js, Express 5                      |
| Database    | PostgreSQL, Sequelize ORM               |
| Auth        | JWT (access + refresh), bcrypt, OTP     |
| Validation  | Joi                                     |
| Security    | helmet, express-rate-limit, CORS        |
| Mail        | nodemailer (Gmail)                      |
| File upload | multer                                  |
| Docs        | swagger-jsdoc, swagger-ui-express       |
| Logging     | winston                                 |
| Tests / CI  | node:test, GitHub Actions               |

---

## 📁 Project Structure

```
src/
├── controller/     # Request handlers (business logic)
├── routes/         # Express routers, wired in main.routes.js
├── models/         # Sequelize models + relations (index.js)
├── guard/          # JWT auth & admin guards
├── lib/            # db, jwt, mail, upload, logger, rate engine
├── utils/          # Joi validators, OTP generator
├── uploads/        # Uploaded product images (gitignored)
├── seed.js         # Seeds default shipping methods
├── swagger.js      # OpenAPI definition
└── server.js       # App entry point
test/               # Unit tests
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+
- PostgreSQL running locally, with a database created (e.g. `store`)

### 2. Install
```bash
git clone <your-repo-url>
cd store-backend
npm install
```

### 3. Configure environment
Copy the example file and fill in your own values:
```bash
cp .env.example .env
```
For `USER_PASSWORD`, use a Gmail **App Password** (not your normal password).
The account that registers with `ADMIN_EMAIL` automatically becomes an admin.

### 4. Seed default data (shipping methods)
```bash
npm run seed
```

### 5. Run
```bash
npm run dev      # development (auto-restart)
npm start        # production
```
Server starts on `http://localhost:4000`. API docs: `http://localhost:4000/docs`.

### 6. Test
```bash
npm test
```

---

## 📚 API Overview

Base URL: `/api`

### Auth — `/auth`
| Method | Endpoint            | Description                  |
| ------ | ------------------- | ---------------------------- |
| POST   | `/register`         | Register + send OTP          |
| POST   | `/verify`           | Verify email with OTP        |
| POST   | `/login`            | Login, returns access token  |
| POST   | `/refresh`          | New access token from cookie |
| POST   | `/logout`           | Logout                       |
| POST   | `/forgot-password`  | Send reset OTP               |
| POST   | `/reset-password`   | Set new password             |

### Products — `/product`
| Method | Endpoint        | Access | Description                          |
| ------ | --------------- | ------ | ------------------------------------ |
| GET    | `/all`          | Public | List (pagination/search/filter/sort) |
| GET    | `/:id`          | Public | Get one product                      |
| POST   | `/create`       | Admin  | Create (with image upload)           |
| PUT    | `/update/:id`   | Admin  | Update                               |
| DELETE | `/delete/:id`   | Admin  | Delete                               |

Example: `GET /api/product/all?page=1&limit=10&search=iphone&minPrice=100&maxPrice=2000&sort=price&order=ASC`

### Other resources
- **Categories** — `/category` (read public; create/edit/delete admin)
- **Cart** — `/cart` (auth required)
- **Addresses** — `/address` (auth required)
- **Shipping** — `/shipping` (read auth; create admin)
- **Orders** — `/order` (checkout & history for users; list & status update for admin)
- **Users** — `/users` (admin only)

Protected routes require an `Authorization: Bearer <accessToken>` header.

---

## 🧮 Rate Engine

`src/lib/rate.service.js` is a small, pure function that calculates an order's `subtotal`, `shippingPrice` and `totalPrice` from cart items and the chosen shipping method. It applies a simple business rule — **free shipping when the subtotal passes a threshold** — and is covered by unit tests. Being pure (no DB, no side effects) makes it easy to test and reason about.

---

## 🔐 Security Notes

- Secrets live in `.env` and are **never committed** (`.gitignore`).
- Passwords are hashed with bcrypt; refresh tokens are stored server-side and sent as httpOnly cookies.
- Auth routes are rate-limited to slow down brute-force attempts.
- Admin-only actions are protected by JWT + role checks.

---

## 🗺 Possible Improvements (next steps)

- Database migrations instead of `sequelize.sync({ alter: true })`
- Soft delete for products/orders
- Payment provider integration (the `Payment` model is ready)
- More test coverage (controllers / integration tests with a test DB)
- Dockerfile + docker-compose for one-command setup
