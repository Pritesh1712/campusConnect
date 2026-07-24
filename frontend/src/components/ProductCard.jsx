import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, shopId }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const imageUrl = product.image || null;

  const handleAddToCart = () => {
    addToCart(product, shopId || product.shop?._id || product.shop);
  };

  return (
    <div className="card product-card fade-in" id={`product-card-${product._id}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={product.name} className="card-img" />
      ) : (
        <div className="card-img img-placeholder" style={{ height: '180px', fontSize: '3rem' }}>
          🛍️
        </div>
      )}

      <div className="card-body">
        <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.25rem' }}>
          {product.name}
        </h3>

        {product.category && (
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem', fontSize: '0.7rem' }}>
            {product.category}
          </span>
        )}

        {product.description && (
          <p className="product-stock" style={{ marginBottom: '0.5rem', lineHeight: '1.4' }}>
            {product.description.length > 60 ? product.description.slice(0, 60) + '...' : product.description}
          </p>
        )}

        <div className="flex-between" style={{ marginTop: '0.75rem', alignItems: 'flex-end' }}>
          <div>
            <div className="product-price">₹{product.price}</div>
            <div className="product-stock">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column', alignItems: 'flex-end' }}>
            <Link to={`/product/${product._id}`} className="btn btn-secondary btn-sm" id={`product-view-${product._id}`}>
              Details
            </Link>
            {user?.role === 'user' && product.stock > 0 && (
              <button
                onClick={handleAddToCart}
                className="btn btn-primary btn-sm"
                id={`add-to-cart-${product._id}`}
              >
                + Cart
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
