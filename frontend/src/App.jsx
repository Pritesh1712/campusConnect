import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import FloatingCart from './components/FloatingCart';
import ProtectedRoute from './components/ProtectedRoute';

// Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User pages
import Home from './pages/user/Home';
import Shops from './pages/user/Shops';
import ShopDetail from './pages/user/ShopDetail';
import ProductDetail from './pages/user/ProductDetail';
import Cart from './pages/user/Cart';
import Orders from './pages/user/Orders';
import Search from './pages/user/Search';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminShops from './pages/admin/AdminShops';
import AdminOrders from './pages/admin/AdminOrders';

// Shop pages
import ShopDashboard from './pages/shop/ShopDashboard';
import ShopProducts from './pages/shop/ShopProducts';
import ShopOrders from './pages/shop/ShopOrders';

// Delivery
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';

const App = () => {
  return (
    <>
      <Navbar />
      <FloatingCart />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shops" element={<Shops />} />
        <Route path="/shops/:id" element={<ShopDetail />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/search" element={<Search />} />

        {/* User Routes */}
        <Route path="/cart" element={<ProtectedRoute roles={['user']}><Cart /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute roles={['user']}><Orders /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}>
          <Route path="users" element={<AdminUsers />} />
          <Route path="shops" element={<AdminShops />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>

        {/* Shopkeeper Routes */}
        <Route path="/shop" element={<ProtectedRoute roles={['shopkeeper']}><ShopDashboard /></ProtectedRoute>} />
        <Route path="/shop/products" element={<ProtectedRoute roles={['shopkeeper']}><ShopProducts /></ProtectedRoute>} />
        <Route path="/shop/orders" element={<ProtectedRoute roles={['shopkeeper']}><ShopOrders /></ProtectedRoute>} />

        {/* Delivery Routes */}
        <Route path="/delivery" element={<ProtectedRoute roles={['delivery']}><DeliveryDashboard /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default App;
