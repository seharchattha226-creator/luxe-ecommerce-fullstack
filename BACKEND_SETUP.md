# LUXE Ecommerce — Backend Setup Guide

Full-stack setup for the Node.js + Express + MongoDB Atlas API and React frontend.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free cluster
- Two terminal windows (backend + frontend)

---

## Step 1 — MongoDB Atlas

1. Sign in at [MongoDB Atlas](https://cloud.mongodb.com/).
2. Create a **free cluster** (M0).
3. **Database Access** → Add user with password (save credentials).
4. **Network Access** → Add IP Address → `0.0.0.0/0` (development) or your IP.
5. **Database** → Connect → Drivers → copy the connection string.
6. Replace `<password>` and set the database name, e.g.:

   ```
   mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/luxe-store?retryWrites=true&w=majority
   ```

---

## Step 2 — Backend environment

```powershell
cd "c:\Users\R c\OneDrive\Desktop\REACT-WEBSITE\backend"
copy .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=change_this_to_a_long_random_secret_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@luxe.com
ADMIN_PASSWORD=Admin@123456
```

---

## Step 3 — Install backend dependencies

```powershell
cd "c:\Users\R c\OneDrive\Desktop\REACT-WEBSITE\backend"
npm install
```

---

## Step 4 — Seed the database

Imports products from `src/data/products.json` and creates an admin user:

```powershell
npm run seed
```

Default admin login:

- **Email:** `admin@luxe.com`
- **Password:** `Admin@123456`

---

## Step 5 — Start the API server

```powershell
npm run dev
```

API runs at **http://localhost:5000**

Health check: http://localhost:5000/api/health

---

## Step 6 — Frontend setup

Open a **second terminal**:

```powershell
cd "c:\Users\R c\OneDrive\Desktop\REACT-WEBSITE"
npm install
npm run dev
```

Frontend: **http://localhost:5173**

Vite proxies `/api` → `http://localhost:5000` (see `vite.config.js`).

Optional — create root `.env` from example:

```powershell
copy .env.example .env
```

---

## API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register-request` | — | Start sign up — sends 6-digit OTP to email |
| POST | `/api/auth/verify-email` | — | Verify OTP and create account |
| POST | `/api/auth/resend-otp` | — | Resend verification code |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | User | Current user |
| PUT | `/api/auth/profile` | User | Update profile |
| GET | `/api/products` | — | List products (query: search, category, sort) |
| GET | `/api/products/:slug` | — | Product by slug |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| GET | `/api/cart` | User | Get cart |
| POST | `/api/cart` | User | Add to cart |
| PUT | `/api/cart/:itemId` | User | Update quantity |
| DELETE | `/api/cart/:itemId` | User | Remove item |
| DELETE | `/api/cart` | User | Clear cart |
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders` | User | My orders |
| GET | `/api/admin/dashboard` | Admin | Dashboard stats |
| GET | `/api/admin/orders` | Admin | All orders |
| PATCH | `/api/admin/orders/:id` | Admin | Update order status |
| GET | `/api/admin/users` | Admin | All users |

Send JWT as: `Authorization: Bearer <token>`

---

## Backend folder structure (MVC)

```
backend/
├── server.js                 # Entry point
├── .env.example
├── package.json
└── src/
    ├── config/db.js          # MongoDB connection
    ├── models/               # Mongoose schemas
    ├── controllers/          # Business logic
    ├── routes/               # Express routes
    ├── middleware/           # Auth + errors
    ├── utils/                # JWT, formatters
    └── scripts/seed.js       # Database seed
```

---

## Testing the flow

1. Start backend (`npm run dev` in `backend/`).
2. Start frontend (`npm run dev` in project root).
3. Open http://localhost:5173/products — products load from API.
4. Register at `/auth` (email OTP required) or sign in as admin.
5. Add items to cart → Checkout (requires login) → order appears in Profile → Orders.
6. Admin: sign in → `/admin` for dashboard and order management.

---

## Production notes

- Use strong `JWT_SECRET` and restrict MongoDB IP whitelist.
- Set `VITE_API_URL=https://your-api.com/api` for the frontend build.
- Run backend with `npm start` (not nodemon).

---

## Email verification (sign up)

New accounts are **not** created until the user enters the 6-digit code sent to their email.

1. Configure SMTP in `backend/.env` (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`). For Gmail, use an [App Password](https://myaccount.google.com/apppasswords).
2. In **development** without SMTP, the OTP is printed in the backend terminal when you click **Send verification code**.
3. Sign-up rules: valid email format, strong password (8+ chars, upper, lower, number), no disposable temp emails.
4. Sign-in rejects unverified accounts and invalid email formats.
5. OTP expires after **5 minutes**; use **Resend code** (60s cooldown) for a new code.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `Database connection error` | Check `MONGODB_URI`, Atlas IP whitelist, username/password |
| Products empty | Run `npm run seed` in `backend/` |
| CORS errors | Set `CLIENT_URL=http://localhost:5173` in backend `.env` |
| 401 on checkout | Sign in first at `/auth` |
| No OTP email | Set SMTP in `.env`, or read OTP from backend console in dev |
| `Invalid verification code` | Code expires in 5 minutes; use Resend code |
| API not reached | Ensure backend is on port 5000 |
