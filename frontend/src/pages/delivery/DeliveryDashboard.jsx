import React, { useEffect, useState } from 'react';
import { deliveryAPI } from '../../api/delivery';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

const DeliveryDashboard = () => {
  const [available, setAvailable] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('mine');
  const [paymentMode, setPaymentMode] = useState('per_order');
  const [trackingOrders, setTrackingOrders] = useState({}); // orderId -> watchId
  const { user } = useAuth(); // to access user.deliveryPaymentMode initially if we had it in context

  // Cleanup all watchers on unmount
  useEffect(() => {
    return () => {
      Object.values(trackingOrders).forEach(watchId => navigator.geolocation.clearWatch(watchId));
    };
  }, [trackingOrders]);

  const fetchAll = async () => {
    try {
      const [avail, mine] = await Promise.all([
        deliveryAPI.getAvailable(),
        deliveryAPI.getMyDeliveries(),
      ]);
      setAvailable(avail.data);
      setMyDeliveries(mine.data);
      if (user?.deliveryPaymentMode) {
        setPaymentMode(user.deliveryPaymentMode);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleUpdatePaymentMode = async (mode) => {
    try {
      const res = await deliveryAPI.updatePaymentMode(mode);
      setPaymentMode(res.data.mode);
      setMsg(`✅ Payment mode updated to ${mode === 'weekly' ? 'Weekly' : 'Per Order'}`);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error updating payment mode');
    }
  };

  const handleAccept = async (id) => {
    try {
      await deliveryAPI.acceptDelivery(id);
      setMsg('✅ Order accepted! Start your delivery.');
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const handleDeliver = async (id) => {
    try {
      await deliveryAPI.markDelivered(id);
      setMsg('✅ Marked as Delivered!');
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const toggleTracking = (orderId) => {
    if (trackingOrders[orderId]) {
      // Stop tracking
      navigator.geolocation.clearWatch(trackingOrders[orderId]);
      setTrackingOrders(prev => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
      setMsg('🛑 Live tracking stopped.');
    } else {
      // Start tracking
      if (!navigator.geolocation) {
        return setMsg('Geolocation is not supported by your browser');
      }

      setMsg('⏳ Requesting location access...');
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          setMsg('📍 Live tracking active! Sharing your location.');
          const socket = io(SOCKET_URL);
          socket.emit('locationUpdate', {
            orderId,
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          // Close socket after emit or keep it? The watcher will keep emitting.
          // Better to create one socket connection for the component.
        },
        (error) => {
          setMsg(`Error sharing location: ${error.message}`);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );

      setTrackingOrders(prev => ({ ...prev, [orderId]: watchId }));
    }
  };

  const OrderRow = ({ order, actions }) => (
    <div className="card fade-in" style={{ padding: '1.25rem', marginBottom: '1rem' }} id={`delivery-order-${order._id}`}>
      <div className="flex-between mb-2">
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Order #{order._id.slice(-6).toUpperCase()}</p>
          <p style={{ fontWeight: '700' }}>{order.shop?.name}</p>
        </div>
        <span className={`badge status-${order.status.replace(' ', '\\ ')}`}>{order.status}</span>
      </div>
      <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
        <strong>Customer:</strong> {order.user?.name} — {order.user?.phone || 'No phone'}
      </p>
      <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
        📍 <strong>Deliver to:</strong> {order.deliveryAddress}
      </p>
      <p style={{ fontSize: '0.875rem', marginBottom: '0.75rem' }}>
        🏪 <strong>Pick up from:</strong> {order.shop?.location || 'Campus'}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '1.1rem' }}>₹{order.totalAmount?.toFixed(2)}</p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {actions}
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 className="section-title">🚴 Delivery Dashboard</h1>

        {msg && <div className={`alert ${msg.includes('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          <button
            onClick={() => setTab('mine')}
            className={`btn ${tab === 'mine' ? 'btn-primary' : 'btn-secondary'}`}
            id="tab-mine"
            style={{ whiteSpace: 'nowrap' }}
          >
            🚴 My Deliveries ({myDeliveries.filter(o => o.status !== 'Delivered').length})
          </button>
          <button
            onClick={() => setTab('available')}
            className={`btn ${tab === 'available' ? 'btn-primary' : 'btn-secondary'}`}
            id="tab-available"
            style={{ whiteSpace: 'nowrap' }}
          >
            📦 Unassigned Pool ({available.length})
          </button>
          <button
            onClick={() => setTab('settings')}
            className={`btn ${tab === 'settings' ? 'btn-primary' : 'btn-secondary'}`}
            id="tab-settings"
            style={{ whiteSpace: 'nowrap' }}
          >
            ⚙️ Settings
          </button>
        </div>

        {loading ? (
          <div className="spinner-container"><div className="spinner"></div></div>
        ) : tab === 'available' ? (
          available.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📦</div><h3>No orders available for delivery</h3><p>Check back soon!</p></div>
          ) : (
            available.map((order) => (
              <OrderRow
                key={order._id}
                order={order}
                actions={
                  <button onClick={() => handleAccept(order._id)} className="btn btn-primary" id={`accept-delivery-${order._id}`}>
                    🚴 Accept Delivery
                  </button>
                }
              />
            ))
          )
        ) : tab === 'settings' ? (
          <div className="card fade-in" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>⚙️ Payment Preferences</h2>
            <div className="form-group">
              <label className="form-label">How would you like to receive your delivery earnings?</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                <label className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', border: paymentMode === 'per_order' ? '2px solid var(--primary)' : '1px solid var(--border)' }}>
                  <input 
                    type="radio" 
                    name="paymentMode" 
                    value="per_order" 
                    checked={paymentMode === 'per_order'} 
                    onChange={() => handleUpdatePaymentMode('per_order')}
                    style={{ transform: 'scale(1.2)' }}
                  />
                  <div>
                    <h4 style={{ fontWeight: '700', marginBottom: '0.25rem' }}>Per Order (Default)</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Get paid immediately after each successful delivery is marked as completed.</p>
                  </div>
                </label>
                
                <label className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', border: paymentMode === 'weekly' ? '2px solid var(--primary)' : '1px solid var(--border)' }}>
                  <input 
                    type="radio" 
                    name="paymentMode" 
                    value="weekly" 
                    checked={paymentMode === 'weekly'} 
                    onChange={() => handleUpdatePaymentMode('weekly')}
                    style={{ transform: 'scale(1.2)' }}
                  />
                  <div>
                    <h4 style={{ fontWeight: '700', marginBottom: '0.25rem' }}>Weekly Settlement</h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Accumulate your earnings and receive a single bulk payout at the end of every week.</p>
                  </div>
                </label>
              </div>
            </div>
          </div>
        ) : (
          myDeliveries.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🚴</div><h3>No deliveries assigned to you</h3></div>
          ) : (
            myDeliveries.map((order) => (
              <OrderRow
                key={order._id}
                order={order}
                actions={
                  order.status === 'Picked Up' ? (
                    <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column', alignItems: 'flex-end' }}>
                      <button 
                        onClick={() => toggleTracking(order._id)} 
                        className={`btn btn-sm ${trackingOrders[order._id] ? 'btn-danger' : 'btn-primary'}`}
                      >
                        {trackingOrders[order._id] ? '🛑 Stop Sharing Location' : '📍 Share Live Location'}
                      </button>
                      <button onClick={() => handleDeliver(order._id)} className="btn btn-success" id={`delivered-${order._id}`}>
                        ✅ Mark Delivered
                      </button>
                    </div>
                  ) : (
                    <span className={`badge status-${order.status.replace(' ', '\\ ')}`}>{order.status}</span>
                  )
                }
              />
            ))
          )
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
