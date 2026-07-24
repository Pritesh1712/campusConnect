import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { shopsAPI } from '../../api/shops';
import { productsAPI } from '../../api/products';
import { reviewsAPI } from '../../api/reviews';
import ProductCard from '../../components/ProductCard';
import { StarDisplay } from '../../components/StarRating';

const ShopDetail = () => {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      shopsAPI.getById(id),
      productsAPI.getByShop(id),
      reviewsAPI.getShopReviews(id),
    ])
      .then(([{ data: shopData }, { data: productsData }, { data: reviewsData }]) => {
        setShop(shopData);
        setProducts(productsData);
        setReviews(reviewsData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-wrapper"><div className="spinner-container"><div className="spinner"></div></div></div>;
  if (!shop) return <div className="page-wrapper"><div className="container"><div className="alert alert-error">Shop not found</div></div></div>;

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Shop Header */}
        <div className="card" style={{ marginBottom: '2rem', overflow: 'hidden' }}>
          {shop.image ? (
            <img src={shop.image} alt={shop.name} style={{ width: '100%', height: '250px', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '200px', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>
              🏪
            </div>
          )}
          <div className="card-body">
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>{shop.name}</h1>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-primary">{shop.category}</span>
                  <span className={`badge ${shop.isOpen ? 'badge-success' : 'badge-neutral'}`}>
                    {shop.isOpen ? '🟢 Open' : '🔴 Closed'}
                  </span>
                </div>
              </div>
              <StarDisplay rating={shop.rating} numReviews={shop.numReviews} />
            </div>
            {shop.description && (
              <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>{shop.description}</p>
            )}
            {shop.location && (
              <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                📍 {shop.location}
              </p>
            )}
          </div>
        </div>

        {/* Products */}
        <h2 className="section-title">🛍️ Products ({products.length})</h2>
        {products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🛍️</div>
            <h3>No products listed yet</h3>
          </div>
        ) : (
          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            {products.map((p) => <ProductCard key={p._id} product={p} shopId={id} />)}
          </div>
        )}

        {/* Reviews */}
        <h2 className="section-title">⭐ Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <h3>No reviews yet</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {reviews.map((r) => (
              <div key={r._id} className="card" style={{ padding: '1rem' }}>
                <div className="flex-between mb-1">
                  <span style={{ fontWeight: '600' }}>👤 {r.user?.name}</span>
                  <StarDisplay rating={r.rating} />
                </div>
                {r.comment && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{r.comment}</p>}
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopDetail;
