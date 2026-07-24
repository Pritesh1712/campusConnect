# 🎓 Campus Connect — MERN Campus Marketplace & Delivery System

A full-stack campus marketplace built with MongoDB, Express.js, React.js, and Node.js.

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Setup Backend
```bash
cd backend
npm install
# Edit .env and set your MONGO_URI if using Atlas
npm run dev
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**  
Backend runs at: **http://localhost:5000**

---

## 👤 User Roles

| Role | Access |
|------|--------|
| **Admin** | Manage users, approve shops, view all orders |
| **Shopkeeper** | Register shop, manage products, process orders |
| **User** | Browse shops, add to cart, place & track orders |
| **Delivery** | Accept and deliver orders |

## 🔑 First Time Setup

1. Register as **Admin** (any user can self-register as admin during dev)
2. Register a **Shopkeeper** account
3. Log in as Admin → go to `/admin/shops` → Approve the shop
4. Log in as Shopkeeper → go to `/shop/products` → Add products
5. Register a **User** account → browse shops → place an order
6. Register a **Delivery** person → go to `/delivery` → accept & deliver

## 📁 Project Structure

```
Campus-Connect/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── socket.js
│   └── server.js
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

## 🛠️ Key Features
- JWT authentication with role-based access
- Shop registration with admin approval flow
- Product CRUD with image upload (Multer)
- Search products and shops by name
- Cart with single-shop enforcement
- Order management with full status flow
- Real-time order tracking with Socket.io
- Ratings and reviews for products and shops
- Dark / Light theme toggle (persisted in localStorage)
- Responsive design with custom CSS design system

## 📦 Order Status Flow
```
Pending → Accepted → Preparing → Picked Up → Delivered
                                ↘ Cancelled
```

## 🌙 Theme
Click the **🌙/☀️** button in the navbar to switch between dark and light mode.
Your preference is saved automatically.
