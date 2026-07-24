import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const FloatingCart = () => {
  const { totalItems, totalAmount, toastMessage } = useCart();
  const navigate = useNavigate();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '12px',
        zIndex: 9999,
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border)',
            borderLeft: '4px solid var(--primary)',
            animation: 'slideUp 0.3s ease-out',
            fontWeight: '500',
            fontSize: '0.9rem',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Floating Cart Widget */}
      {totalItems > 0 && (
        <button
          onClick={() => navigate('/cart')}
          style={{
            background: 'var(--primary)',
            color: 'var(--text-on-primary)',
            border: 'none',
            padding: '12px 24px',
            borderRadius: 'var(--radius-full)',
            boxShadow: 'var(--shadow-lg)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontWeight: '600',
            fontSize: '1rem',
            transition: 'transform 0.2s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ width: '20px', height: '20px' }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              ></path>
            </svg>
            <span>{totalItems} items</span>
          </div>
          <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.3)' }}></div>
          <span>₹{totalAmount.toFixed(2)}</span>
        </button>
      )}
      
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default FloatingCart;
