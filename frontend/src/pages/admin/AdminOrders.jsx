import React, { useEffect, useState } from 'react';
import { ordersAPI } from '../../api/orders';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchOrders = () => {
    ordersAPI.getAllOrders()
      .then(({ data }) => setOrders(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatus = async (id, status) => {
    try {
      await ordersAPI.updateStatus(id, status);
      setMsg(`Order updated to "${status}"`);
      fetchOrders();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1.5rem' }}>📦 All Orders</h1>
      {msg && <div className="alert alert-info">{msg}</div>}

      {loading ? (
        <div className="spinner-container"><div className="spinner"></div></div>
      ) : orders.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📦</div><h3>No orders yet</h3></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Shop</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} id={`admin-order-${order._id}`}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>#{order._id.slice(-6).toUpperCase()}</td>
                  <td>{order.user?.name}</td>
                  <td>{order.shop?.name}</td>
                  <td style={{ fontWeight: '700', color: 'var(--primary)' }}>₹{order.totalAmount?.toFixed(2)}</td>
                  <td>
                    <span className={`badge status-${order.status.replace(' ', '\\ ')}`}>{order.status}</span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {['Accepted', 'Preparing', 'Picked Up', 'Delivered'].map((s) => (
                          order.status !== s && (
                            <button key={s} onClick={() => handleStatus(order._id, s)} className="btn btn-sm btn-secondary" id={`admin-order-${order._id}-${s.toLowerCase().replace(' ','-')}`}>
                              {s}
                            </button>
                          )
                        ))}
                        <button onClick={() => handleStatus(order._id, 'Cancelled')} className="btn btn-danger btn-sm" id={`admin-cancel-${order._id}`}>Cancel</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
