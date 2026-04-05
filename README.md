# HealCart (Full-Stack)

Smart healthcare + medicine management platform:

- JWT auth (signup/login) + protected routes
- Health profile + health score + charts
- Medicine store + details + cart + dummy checkout
- Monthly kit generator (demo logic)
- Prescription verification upload (demo)
- **Medicine Expiry Tracker (highlight feature)**:
  - Virtual medicine box (inventory)
  - Days-left calculation + color indicators
  - “Expiring in 7 days” + expired alerts (toasts)
  - Reorder Now button
  - Inventory insights (total / expiring soon / expired)

## Folder Structure

- `backend/` Express + MongoDB + JWT
- `healcart/` Vite + React + Tailwind (frontend)

## Prerequisites

1. Install **Node.js LTS** (includes `node`, `npm`, `npx`)
2. Have a MongoDB instance:
   - Local MongoDB, or
   - MongoDB Atlas (recommended for deployment)

## Backend Setup

1. Open `backend/.env.example` and copy it to `backend/.env`
2. Update values (example):

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/healcart
JWT_SECRET=change_me_super_secret
CORS_ORIGIN=http://localhost:5173
```

3. Install and run:

```bash
cd backend
npm install
npm run dev
```

Backend health check: `http://localhost:4000/health`

On first run, the backend auto-seeds demo medicines into MongoDB.

## Frontend Setup

```bash
cd healcart
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

Dev proxy is configured so frontend can call backend via `/api/*`.

## Demo Flow (Exhibition-Ready)

1. Sign up → update profile (diseases + mental health)
2. Go to **Store** → add medicines → **Cart** → **Checkout**
3. Checkout creates an order and auto-adds items into **Inventory**
4. Open **Expiry Tracker** to see:
   - days-left and color status
   - toast reminders for expiring/expired items
   - reorder button (adds item to cart)

## Key API Endpoints

- Auth:
  - `POST /api/auth/signup`
  - `POST /api/auth/login`
- Profile:
  - `GET /api/profile/me`
  - `PUT /api/profile`
- Medicines:
  - `GET /api/medicines?q=&minPrice=&maxPrice=`
  - `GET /api/medicines/:id`
- Inventory (Expiry Tracker):
  - `GET /api/inventory`
  - `POST /api/inventory/add`
  - `PUT /api/inventory/update`
  - `DELETE /api/inventory/remove`
- Orders:
  - `GET /api/orders`
  - `POST /api/orders/checkout`
- Prescription:
  - `POST /api/prescriptions/verify` (multipart file upload)
- Monthly Kit:
  - `GET /api/kit/monthly`

