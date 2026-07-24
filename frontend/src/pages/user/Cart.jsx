import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ordersAPI } from '../../api/orders';

const Cart = () => {
  const { cartItems, cartShopId, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user?.address || '');
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    if (!address.trim()) { setError('Please enter a delivery address'); return; }
    if (!cartShopId) { setError('Cart is empty'); return; }
    setError('');
    setPlacing(true);

    try {
      const res = await loadRazorpay();
      if (!res) {
        setError('Razorpay SDK failed to load. Are you online?');
        setPlacing(false);
        return;
      }

      // 1. Create razorpay order on our backend
      const { data: rpOrder } = await ordersAPI.createRazorpayOrder(totalAmount);

      // If the backend detected our dummy key, it returns a mock order ID.
      // We must bypass the actual Razorpay SDK because it will crash if given a dummy key.
      if (rpOrder.id && rpOrder.id.startsWith('order_mock_')) {
        // Simulate a successful Razorpay payment response
        const mockResponse = {
          razorpay_order_id: rpOrder.id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock_signature_bypass'
        };

        alert('Notice: You are using dummy Razorpay keys. Bypassing the actual Razorpay modal and simulating a successful payment!');

        await ordersAPI.verifyRazorpayPayment(mockResponse);

        await ordersAPI.create({
          shopId: cartShopId,
          items: cartItems.map((i) => ({ product: i._id, quantity: i.quantity })),
          deliveryAddress: address,
          note,
          razorpayOrderId: mockResponse.razorpay_order_id,
          razorpayPaymentId: mockResponse.razorpay_payment_id,
          razorpaySignature: mockResponse.razorpay_signature
        });

        clearCart();
        navigate('/orders');
        return;
      }

      const options = {
        key: 'rzp_test_T1urCRxVE70SVz',
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        name: 'Campus Connect',
        description: 'Food Order Payment',
        order_id: rpOrder.id,
        handler: async function (response) {
          try {
            // 2. Verify payment on backend
            await ordersAPI.verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            // 3. Create actual order in our database
            await ordersAPI.create({
              shopId: cartShopId,
              items: cartItems.map((i) => ({ product: i._id, quantity: i.quantity })),
              deliveryAddress: address,
              note,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });

            clearCart();
            navigate('/orders');
          } catch (err) {
            setError('Payment verification failed or order creation error');
            setPlacing(false);
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone || '9999999999'
        },
        theme: {
          color: '#6366f1' // our primary color
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        setError(response.error.description);
        setPlacing(false);
      });
      paymentObject.open();

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize payment');
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Browse shops and add items to your cart</p>
            <Link to="/shops" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              🏪 Browse Shops
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">🛒 Your Cart</h1>

        <div className="grid-2" style={{ alignItems: 'start', gap: '2rem' }}>
          {/* Cart Items */}
          <div>
            {cartItems.map((item) => (
              <div key={item._id} className="cart-item" id={`cart-item-${item._id}`}>
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div style={{ width: '72px', height: '72px', background: 'var(--bg-hover)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>🛍️</div>
                )}
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{item.name}</p>
                  <p style={{ color: 'var(--primary)', fontWeight: '700' }}>₹{item.price}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                  <div className="qty-control">
                    <button className="qty-btn" onClick={() => updateQuantity(item._id, item.quantity - 1)} id={`qty-dec-${item._id}`}>−</button>
                    <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: '600' }}>{item.quantity}</span>
                    <button className="qty-btn" onClick={() => updateQuantity(item._id, item.quantity + 1)} id={`qty-inc-${item._id}`}>+</button>
                  </div>
                  <button onClick={() => removeFromCart(item._id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} id={`remove-item-${item._id}`}>
                    🗑️ Remove
                  </button>
                </div>
              </div>
            ))}

            <button onClick={clearCart} className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', marginTop: '0.5rem' }} id="clear-cart-btn">
              🗑️ Clear Cart
            </button>
          </div>

          {/* Order Summary */}
          <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '80px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>📋 Order Summary</h2>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="delivery-address">Delivery Address *</label>
              <textarea
                id="delivery-address"
                className="form-textarea"
                placeholder="e.g., Room 304, Boys Hostel Block A"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                style={{ minHeight: '80px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="order-note">Note for shop (optional)</label>
              <input
                id="order-note"
                className="form-input"
                placeholder="e.g., No spice, extra ketchup"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginBottom: '1rem' }}>
              {cartItems.map((item) => (
                <div key={item._id} className="flex-between" style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  <span>{item.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex-between" style={{ fontWeight: '700', fontSize: '1.1rem', marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>₹{totalAmount.toFixed(2)}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
                💳 Secure Payment via Razorpay
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              className="btn btn-primary btn-block btn-lg"
              disabled={placing}
              id="place-order-btn"
            >
              {placing ? '⏳ Processing Payment...' : '💳 Pay & Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
