# 📦 InvenTrack — MERN Inventory Management System

A full-featured, production-ready Inventory Management System built with the MERN stack (MongoDB, Express, React, Node.js).

---

## ✨ Features

- 🔐 **Authentication** — JWT-based login/register with role support (Admin / Manager / Staff)
- 📦 **Products** — Full CRUD with search, filter by category/stock status, and stock updates
- 🏷️ **Categories** — Manage product categories with custom colors
- 🏭 **Suppliers** — Track your suppliers with contact info
- 🔄 **Transactions** — Auto-logged stock-in / stock-out / adjustment history
- 📊 **Dashboard** — Live stats, charts, low-stock alerts, recent transactions
- 🎨 **Dark UI** — Sleek dark theme with responsive design

---

## 🛠️ Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) v16+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) **or** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cloud)
- npm v8+

---

## 🚀 Quick Start

### Step 1 — Install Dependencies

```bash
# From the root folder
npm run install-all
```

### Step 2 — Configure Environment

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/inventory_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

> For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

### Step 3 — Seed Demo Data (optional but recommended)

```bash
npm run seed
```

This creates:
- **Admin account**: `admin@demo.com` / `admin123`
- 5 categories, 3 suppliers, 10 sample products

### Step 4 — Run the App

**Option A: Run both together (requires root install)**
```bash
npm install          # installs concurrently
npm run dev          # starts both backend + frontend
```

**Option B: Run separately**
```bash
# Terminal 1 — Backend
cd backend
npm run dev          # runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm start            # runs on http://localhost:3000
```

Open: **http://localhost:3000**

---

## 📁 Project Structure

```
inventory-management-system/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Supplier.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── supplierRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── dashboardRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── server.js
│   ├── seed.js
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Categories.js
│   │   │   ├── Suppliers.js
│   │   │   └── Transactions.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get current user |
| PUT | /api/auth/profile | Update profile |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List products (search/filter) |
| POST | /api/products | Create product |
| GET | /api/products/:id | Get single product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Soft delete product |
| PATCH | /api/products/:id/stock | Update stock |

### Categories, Suppliers, Transactions
Full CRUD at `/api/categories`, `/api/suppliers`, `/api/transactions`

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard/stats | Get dashboard statistics |

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router v6, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| HTTP Client | Axios |
| Notifications | react-hot-toast |

---

## 📝 Notes

- Deleting products/categories/suppliers is a **soft delete** (sets `isActive: false`)
- Stock changes automatically create a **Transaction** record
- The frontend proxies API calls to `localhost:5000` via `package.json` proxy setting
- Change `JWT_SECRET` in production!
