import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { ordersAPI } from '../../api/orders';
import OrderCard from '../../components/OrderCard';

const SOCKET_URL = 'http://localhost:5000';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    ordersAPI.getMyOrders()
      .then(({ data }) => setOrders(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();

    // Socket.io: listen for order status updates
    const socket = io(SOCKET_URL);

    return () => socket.disconnect();
  }, []);

  // Join socket room for each order on load
  useEffect(() => {
    if (orders.length === 0) return;
    const socket = io(SOCKET_URL);
    orders.forEach((o) => socket.emit('joinOrderRoom', o._id));

    socket.on('orderStatusUpdated', ({ orderId, status }) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
    });

    return () => socket.disconnect();
  }, [orders.length]);

  if (loading) return <div className="page-wrapper"><div className="spinner-container"><div className="spinner"></div></div></div>;

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">📋 My Orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No orders yet</h3>
            <p>Place your first order from a campus shop!</p>
          </div>
        ) : (
          <div style={{ maxWidth: '700px' }}>
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
