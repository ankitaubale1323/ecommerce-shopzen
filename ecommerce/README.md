# 🛍️ ShopZen — 3-Tier E-Commerce Application

A full-stack e-commerce platform built with **React + Vite + Tailwind CSS** (frontend), **Node.js + Express** (backend), and **MongoDB** (database).

---

## 🏗️ Architecture

```
┌─────────────────────┐     HTTP/REST     ┌──────────────────────┐     Mongoose     ┌──────────────────┐
│   FRONTEND (React)  │ ────────────────► │  BACKEND (Node.js)   │ ───────────────► │  DATABASE        │
│   Vite + Tailwind   │ ◄──────────────── │  Express REST API    │ ◄─────────────── │  MongoDB         │
│   Port: 5173        │                   │  Port: 5000          │                   │  Port: 27017     │
└─────────────────────┘                   └──────────────────────┘                   └──────────────────┘
```

---

## 📁 Project Structure

```
ecommerce/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Profile
│   │   ├── productController.js   # CRUD for products
│   │   ├── orderController.js     # Orders + Admin stats
│   │   └── userController.js      # Admin user management
│   ├── middleware/
│   │   └── auth.js                # JWT protect + admin guard
│   ├── models/
│   │   ├── User.js                # User schema + bcrypt
│   │   ├── Product.js             # Product + reviews schema
│   │   └── Order.js               # Order schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   └── otherRoutes.js
│   ├── .env.example               # Environment variables template
│   ├── seed.js                    # Database seeder
│   └── server.js                  # Express app entry point
│
└── frontend/
    └── src/
        ├── components/
        │   ├── common/
        │   │   └── UserLayout.jsx    # Navbar + Footer
        │   └── user/
        │       └── ProductCard.jsx   # Reusable product card
        ├── context/
        │   ├── AuthContext.jsx       # Auth state + JWT
        │   └── CartContext.jsx       # Cart with localStorage
        ├── pages/
        │   ├── user/
        │   │   ├── Home.jsx          # Landing page
        │   │   ├── Products.jsx      # Product listing + filters
        │   │   ├── ProductDetail.jsx # Product + reviews
        │   │   ├── Cart.jsx          # Shopping cart
        │   │   ├── Checkout.jsx      # Order placement
        │   │   ├── Orders.jsx        # My orders list
        │   │   ├── OrderDetail.jsx   # Order tracking
        │   │   ├── Profile.jsx       # User settings
        │   │   ├── Login.jsx
        │   │   └── Register.jsx
        │   └── admin/
        │       ├── AdminLayout.jsx   # Sidebar navigation
        │       ├── Dashboard.jsx     # Stats + charts
        │       ├── AdminProducts.jsx # Products CRUD
        │       ├── AdminOrders.jsx   # Orders management
        │       └── AdminUsers.jsx    # Users management
        ├── utils/
        │   └── api.js               # Axios instance + interceptors
        └── App.jsx                  # Routes + Auth guards
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
NODE_ENV=development
```

### 3. Seed Database

```bash
cd backend
node seed.js
```

This creates:
- **Admin**: admin@shopzen.com / admin123
- **User**: user@shopzen.com / user123
- **12 sample products** across 6 categories

### 4. Run the App

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- **User App**: http://localhost:5173
- **Admin Panel**: http://localhost:5173/admin
- **API**: http://localhost:5000/api

---

## ✨ Features

### 👤 User Frontend
- 🏠 **Homepage** — Hero banner, categories, featured products
- 🔍 **Product Search & Filter** — By keyword, category, price range, sort
- 📦 **Product Detail** — Images, reviews, add to cart
- 🛒 **Shopping Cart** — Persistent (localStorage), quantity controls
- 💳 **Checkout** — Address form, payment method selection
- 📋 **Order Tracking** — Status progress stepper
- 👤 **Profile** — Edit profile, change password
- ⭐ **Reviews** — Add star ratings and comments

### 🔐 Admin Panel
- 📊 **Dashboard** — Revenue, order stats, sales chart
- 📦 **Products CRUD** — Create, edit, delete, toggle featured/active
- 🛍️ **Orders Management** — Update status, view details, delete
- 👥 **Users Management** — Edit roles, activate/deactivate, delete

### 🔒 Security
- JWT-based authentication
- Bcrypt password hashing
- Protected routes (user + admin)
- Admin role guard middleware

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Private |
| PUT | `/api/auth/profile` | Private |
| PUT | `/api/auth/change-password` | Private |

### Products
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| GET | `/api/products/categories` | Public |
| POST | `/api/products/:id/reviews` | Private |
| GET | `/api/products/admin/all` | Admin |
| POST | `/api/products/admin/create` | Admin |
| PUT | `/api/products/admin/:id` | Admin |
| DELETE | `/api/products/admin/:id` | Admin |

### Orders
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/orders` | Private |
| GET | `/api/orders/my` | Private |
| GET | `/api/orders/:id` | Private |
| GET | `/api/orders/admin/all` | Admin |
| GET | `/api/orders/admin/stats` | Admin |
| PUT | `/api/orders/admin/:id/status` | Admin |
| DELETE | `/api/orders/admin/:id` | Admin |

### Users (Admin)
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/admin/users` | Admin |
| GET | `/api/admin/users/:id` | Admin |
| PUT | `/api/admin/users/:id` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | React Router v6 |
| State | Context API + localStorage |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | React Icons |
| Toasts | React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + Bcryptjs |

---

## 📦 Deployment

### Backend (Railway / Render)
1. Set environment variables
2. Deploy from `/backend` directory

### Frontend (Vercel / Netlify)
1. Update `vite.config.js` proxy target to your backend URL
2. Build: `npm run build`
3. Deploy `dist/` folder

### MongoDB Atlas
1. Create free cluster at mongodb.com
2. Update `MONGODB_URI` in `.env`
