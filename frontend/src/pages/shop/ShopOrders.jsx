import React, { useEffect, useState } from 'react';
import { ordersAPI } from '../../api/orders';
import { deliveryAPI } from '../../api/delivery';
import OrderCard from '../../components/OrderCard';

const SHOPKEEPER_STATUS_MAP = {
  Pending: ['Accepted', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Picked Up'],
  'Picked Up': [],
  Delivered: [],
  Cancelled: [],
};

const ShopOrders = () => {
  const [orders, setOrders] = useState([]);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchOrders = async () => {
    try {
      const [ordersRes, deliveryRes] = await Promise.all([
        ordersAPI.getShopOrders(),
        deliveryAPI.getAvailablePersons()
      ]);
      setOrders(ordersRes.data);
      setDeliveryPersons(deliveryRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleAssignDelivery = async (orderId, deliveryPersonId) => {
    try {
      await ordersAPI.assignDelivery(orderId, deliveryPersonId);
      setMsg(`✅ Delivery person assigned successfully`);
      fetchOrders();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error assigning delivery person');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await ordersAPI.updateStatus(orderId, status);
      setMsg(`✅ Order updated to "${status}"`);
      fetchOrders();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error updating order');
    }
  };

  const active = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status));
  const past = orders.filter((o) => ['Delivered', 'Cancelled'].includes(o.status));

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 className="section-title">🛒 Shop Orders</h1>
        {msg && <div className="alert alert-success">{msg}</div>}

        {loading ? (
          <div className="spinner-container"><div className="spinner"></div></div>
        ) : orders.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📦</div><h3>No orders received yet</h3></div>
        ) : (
          <>
            {active.length > 0 && (
              <>
                <h2 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--primary)' }}>
                  🔔 Active Orders ({active.length})
                </h2>
                {active.map((o) => (
                  <OrderCard
                    key={o._id}
                    order={o}
                    onStatusChange={handleStatusChange}
                    allowedStatuses={SHOPKEEPER_STATUS_MAP[o.status] || []}
                    deliveryPersons={deliveryPersons}
                    onAssignDelivery={handleAssignDelivery}
                  />
                ))}
              </>
            )}

            {past.length > 0 && (
              <>
                <h2 style={{ fontSize: '1.1rem', fontWeight: '700', margin: '1.5rem 0 1rem', color: 'var(--text-muted)' }}>
                  📋 Past Orders ({past.length})
                </h2>
                {past.map((o) => <OrderCard key={o._id} order={o} />)}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ShopOrders;
