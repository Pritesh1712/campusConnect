import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { productsAPI } from '../../api/products';
import { reviewsAPI } from '../../api/reviews';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import StarRating, { StarDisplay } from '../../components/StarRating';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { addToCart } = useCart();
  const { user } = useAuth();

  const fetchReviews = () =>
    reviewsAPI.getProductReviews(id).then(({ data }) => setReviews(data));

  useEffect(() => {
    Promise.all([productsAPI.getById(id), reviewsAPI.getProductReviews(id)])
      .then(([{ data: p }, { data: r }]) => { setProduct(p); setReviews(r); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (product) addToCart(product, product.shop?._id || product.shop);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!rating) { setReviewMsg('Please select a rating'); return; }
    setSubmitting(true);
    setReviewMsg('');
    try {
      await reviewsAPI.addReview({ productId: id, rating, comment });
      setRating(0);
      setComment('');
      setReviewMsg('✅ Review submitted!');
      await fetchReviews();
      // Re-fetch product for updated rating
      const { data } = await productsAPI.getById(id);
      setProduct(data);
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-wrapper"><div className="spinner-container"><div className="spinner"></div></div></div>;
  if (!product) return <div className="page-wrapper"><div className="container"><div className="alert alert-error">Product not found</div></div></div>;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="grid-2" style={{ marginBottom: '2rem', alignItems: 'start' }}>
          {/* Image */}
          <div>
            {product.image ? (
              <img src={product.image} alt={product.name} style={{ width: '100%', borderRadius: 'var(--radius-lg)', maxHeight: '400px', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '300px', borderRadius: 'var(--radius-lg)', background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
                🛍️
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>{product.name}</h1>
            {product.category && <span className="badge badge-primary" style={{ marginBottom: '1rem', display: 'inline-flex' }}>{product.category}</span>}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <StarDisplay rating={product.rating} numReviews={product.numReviews} />
            </div>
            <div className="product-price" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>₹{product.price}</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{product.description}</p>
            <p style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: '600', marginBottom: '1.5rem' }}>
              {product.stock > 0 ? `✅ ${product.stock} in stock` : '❌ Out of stock'}
            </p>
            {product.shop && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                🏪 {product.shop.name}
              </p>
            )}
            {user?.role === 'user' && product.stock > 0 && (
              <button onClick={handleAddToCart} className="btn btn-primary btn-lg" id="product-add-to-cart">
                🛒 Add to Cart
              </button>
            )}
            {!user && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <a href="/login" style={{ color: 'var(--primary)' }}>Log in</a> to add to cart
              </p>
            )}
          </div>
        </div>

        {/* Reviews */}
        <h2 className="section-title">⭐ Reviews</h2>

        {/* Add Review Form */}
        {user?.role === 'user' && (
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Write a Review</h3>
            {reviewMsg && (
              <div className={`alert ${reviewMsg.includes('✅') ? 'alert-success' : 'alert-error'}`}>{reviewMsg}</div>
            )}
            <form onSubmit={handleReviewSubmit} id="review-form">
              <div className="form-group">
                <label className="form-label">Your Rating</label>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="review-comment">Comment (optional)</label>
                <textarea
                  id="review-comment"
                  className="form-textarea"
                  placeholder="Share your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting} id="review-submit-btn">
                {submitting ? '⏳ Submitting...' : '✉️ Submit Review'}
              </button>
            </form>
          </div>
        )}

        {reviews.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <h3>No reviews yet — be the first!</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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

export default ProductDetail;
