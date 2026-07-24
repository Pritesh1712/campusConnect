import React from 'react';
import { Link } from 'react-router-dom';

const PLACEHOLDER = '🏪';

const ShopCard = ({ shop }) => {
  const imageUrl = shop.image ? shop.image : null;

  return (
    <div className="card shop-card" id={`shop-card-${shop._id}`} style={{
      background: 'var(--bg-card)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      border: '1px solid var(--border)',
      boxShadow: 'var(--shadow-sm)',
      transition: 'all 0.3s ease',
    }}>
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={shop.name} 
          style={{ width: '100%', height: '160px', objectFit: 'cover' }} 
        />
      ) : (
        <div style={{ 
          height: '160px', 
          fontSize: '3rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          background: 'var(--bg-hover)' 
        }}>
          {PLACEHOLDER}
        </div>
      )}
      <div className="card-body" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', margin: 0 }}>{shop.name}</h3>
          <span className={`badge ${shop.isOpen ? 'badge-success' : 'badge-neutral'}`}>
            {shop.isOpen ? 'Open' : 'Closed'}
          </span>
        </div>

        <span className="badge badge-primary" style={{ marginBottom: '0.75rem', display: 'inline-flex' }}>
          {shop.category}
        </span>

        {shop.description && (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: '1.5' }}>
            {shop.description.length > 80 ? shop.description.slice(0, 80) + '...' : shop.description}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)' }}>
            ⭐ <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {shop.rating > 0 ? Number(shop.rating).toFixed(1) : 'New'}
            </span>
          </div>
          <Link to={`/shops/${shop._id}`} className="btn btn-primary btn-sm" id={`shop-view-${shop._id}`}>
            View Shop →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ShopCard;
