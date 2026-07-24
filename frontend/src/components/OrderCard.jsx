import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MapTracker from './MapTracker';

const STATUS_STEPS = ['Pending', 'Accepted', 'Preparing', 'Picked Up', 'Delivered'];

const OrderCard = ({ order, onStatusChange, allowedStatuses, deliveryPersons, onAssignDelivery }) => {
  const currentStep = STATUS_STEPS.indexOf(order.status);
  const [showMap, setShowMap] = useState(false);

  return (
    <div className="card fade-in" style={{ marginBottom: '1rem' }} id={`order-card-${order._id}`}>
      <div className="card-body">
        {/* Header */}
        <div className="flex-between mb-2">
          <div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Order #{order._id.slice(-6).toUpperCase()}
            </p>
            <p style={{ fontWeight: '600', marginTop: '0.15rem' }}>
              {order.shop?.name || 'Shop'}
            </p>
          </div>
          <span className={`badge status-${order.status.replace(' ', '\\ ')}`}>
            {order.status}
          </span>
        </div>

        {/* Order Tracker */}
        {order.status !== 'Cancelled' && (
          <div className="order-tracker">
            {STATUS_STEPS.map((step, idx) => (
              <div key={step} className="tracker-step">
                <div className={`tracker-dot ${idx < currentStep ? 'done' : idx === currentStep ? 'active' : ''}`}>
                  {idx < currentStep ? '✓' : idx + 1}
                </div>
                <span className={`tracker-label ${idx < currentStep ? 'done' : idx === currentStep ? 'active' : ''}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Items */}
        <div style={{ marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
          {order.items?.map((item, idx) => (
            <div key={idx} className="flex-between" style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontWeight: '600' }}>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex-between" style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total</p>
            <p style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--primary)' }}>
              ₹{order.totalAmount?.toFixed(2)}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {/* Status Update Buttons */}
            {allowedStatuses && allowedStatuses.map((status) => (
              <button
                key={status}
                onClick={() => onStatusChange(order._id, status)}
                className={`btn btn-sm ${status === 'Cancelled' ? 'btn-danger' : 'btn-success'}`}
                id={`order-status-${order._id}-${status.toLowerCase().replace(' ', '-')}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Delivery info */}
        {order.deliveryPerson ? (
          <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              🚴 Delivery assigned to: {order.deliveryPerson.name} ({order.deliveryPerson.phone})
            </p>
            {order.status === 'Picked Up' && (
              <button onClick={() => setShowMap(true)} className="btn btn-sm btn-primary">
                🗺️ Track Delivery
              </button>
            )}
          </div>
        ) : (
          deliveryPersons && order.status === 'Preparing' && (
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem', color: 'var(--text-muted)' }}>
                Assign Delivery Person:
              </label>
              <select
                className="form-select form-select-sm"
                onChange={(e) => {
                  if (e.target.value) onAssignDelivery(order._id, e.target.value);
                }}
                defaultValue=""
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
              >
                <option value="" disabled>Select delivery person...</option>
                {deliveryPersons.map(person => (
                  <option key={person._id} value={person._id}>{person.name} ({person.phone})</option>
                ))}
              </select>
            </div>
          )
        )}
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          📍 Delivery Address: {order.deliveryAddress}
        </p>
      </div>

      {showMap && (
        <MapTracker 
          order={order} 
          onClose={() => setShowMap(false)} 
        />
      )}
    </div>
  );
};

export default OrderCard;
