import React, { useEffect, useState } from 'react';
import { shopsAPI } from '../../api/shops';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['Food', 'Stationery', 'Electronics', 'Clothing', 'Books', 'Other'];

// ✅ Defined OUTSIDE ShopDashboard so React never unmounts it on parent re-render
//    (defining it inside was causing focus loss after every keypress)
const ShopForm = ({ form, setForm, imageFile, setImageFile, onSubmit, submitLabel }) => (
  <form onSubmit={onSubmit} id="shop-form">
    <div className="form-group">
      <label className="form-label" htmlFor="shop-name">Shop Name *</label>
      <input
        id="shop-name"
        className="form-input"
        value={form.name || ''}
        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
        required
        placeholder="e.g., Campus Eats"
      />
    </div>

    <div className="form-group">
      <label className="form-label" htmlFor="shop-desc">Description</label>
      <textarea
        id="shop-desc"
        className="form-textarea"
        value={form.description || ''}
        onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
        placeholder="Tell customers about your shop..."
      />
    </div>

    <div className="form-group">
      <label className="form-label" htmlFor="shop-category">Category</label>
      <select
        id="shop-category"
        className="form-select"
        value={form.category || 'Other'}
        onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
      >
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>

    <div className="form-group">
      <label className="form-label" htmlFor="shop-location">Location</label>
      <input
        id="shop-location"
        className="form-input"
        value={form.location || ''}
        onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
        placeholder="e.g., Block A, Ground Floor"
      />
    </div>

    <div className="form-group">
      <label className="form-label" htmlFor="shop-image">Shop Image</label>
      <input
        id="shop-image"
        type="file"
        className="form-input"
        accept="image/*"
        onChange={(e) => setImageFile(e.target.files[0])}
      />
    </div>

    <button type="submit" className="btn btn-primary" id="shop-submit-btn">
      {submitLabel}
    </button>
  </form>
);

const ShopDashboard = () => {
  const { user } = useAuth();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchShop = () => {
    shopsAPI.getMyShop()
      .then(({ data }) => {
        setShop(data);
        setForm({
          name: data.name,
          description: data.description,
          category: data.category,
          location: data.location,
        });
      })
      .catch(() => setShop(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchShop(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);
    try {
      await shopsAPI.create(fd);
      setMsg('✅ Shop created! Waiting for admin approval.');
      fetchShop();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error creating shop');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);
    try {
      await shopsAPI.update(shop._id, fd);
      setMsg('✅ Shop updated!');
      setEditing(false);
      fetchShop();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error updating shop');
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="spinner-container"><div className="spinner"></div></div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '700px' }}>
        <h1 className="section-title">🏪 My Shop</h1>

        {msg && (
          <div className={`alert ${msg.includes('✅') ? 'alert-success' : 'alert-error'}`}>
            {msg}
          </div>
        )}

        {!user.isApproved && (
          <div className="alert alert-info">
            ⏳ Your shopkeeper account is awaiting admin approval.
          </div>
        )}

        {!shop ? (
          <div className="card" style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Register Your Shop</h2>
            <ShopForm
              form={form}
              setForm={setForm}
              imageFile={imageFile}
              setImageFile={setImageFile}
              onSubmit={handleCreate}
              submitLabel="🚀 Create Shop"
            />
          </div>
        ) : (
          <div>
            {/* Shop Info Card */}
            <div className="card" style={{ marginBottom: '1.5rem', overflow: 'hidden' }}>
              {shop.image && (
                <img
                  src={shop.image}
                  alt={shop.name}
                  style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                />
              )}
              <div className="card-body">
                <div className="flex-between mb-2">
                  <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>{shop.name}</h2>
                  <span className={`badge ${shop.isApproved ? 'badge-success' : 'badge-warning'}`}>
                    {shop.isApproved ? '✅ Approved' : '⏳ Pending Approval'}
                  </span>
                </div>

                <span
                  className="badge badge-primary"
                  style={{ marginBottom: '0.5rem', display: 'inline-flex' }}
                >
                  {shop.category}
                </span>

                {shop.description && (
                  <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    {shop.description}
                  </p>
                )}
                {shop.location && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    📍 {shop.location}
                  </p>
                )}

                <div className="flex-between" style={{ marginTop: '1rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    ⭐ {shop.rating || '—'} ({shop.numReviews} reviews)
                  </span>
                  <button
                    onClick={() => setEditing(!editing)}
                    className="btn btn-secondary btn-sm"
                    id="edit-shop-btn"
                  >
                    {editing ? '✕ Cancel' : '✏️ Edit Shop'}
                  </button>
                </div>
              </div>
            </div>

            {/* Edit Form */}
            {editing && (
              <div className="card" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Update Shop Details</h3>
                <ShopForm
                  form={form}
                  setForm={setForm}
                  imageFile={imageFile}
                  setImageFile={setImageFile}
                  onSubmit={handleUpdate}
                  submitLabel="💾 Save Changes"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopDashboard;
