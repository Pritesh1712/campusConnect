import React, { useEffect, useState } from 'react';
import { productsAPI } from '../../api/products';

const EMPTY_FORM = { name: '', description: '', price: '', category: 'General', stock: '' };

const ShopProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchProducts = () => {
    productsAPI.getMyProducts()
      .then(({ data }) => setProducts(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append('image', imageFile);

    try {
      if (editingId) {
        await productsAPI.update(editingId, fd);
        setMsg('✅ Product updated!');
      } else {
        await productsAPI.create(fd);
        setMsg('✅ Product added!');
      }
      setForm(EMPTY_FORM);
      setImageFile(null);
      setEditingId(null);
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const handleEdit = (p) => {
    setForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock });
    setEditingId(p._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productsAPI.delete(id);
      setMsg('Product deleted');
      fetchProducts();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="flex-between mb-3">
          <h1 className="section-title" style={{ margin: 0 }}>🛍️ My Products</h1>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm(EMPTY_FORM); }} className="btn btn-primary" id="add-product-btn">
            {showForm ? 'Cancel' : '+ Add Product'}
          </button>
        </div>

        {msg && <div className={`alert ${msg.includes('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        {/* Add/Edit Form */}
        {showForm && (
          <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleSubmit} id="product-form">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Veg Burger" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Snacks" />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" min="0" className="form-input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required placeholder="50" />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input type="number" min="0" className="form-input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="100" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your product..." />
              </div>
              <div className="form-group">
                <label className="form-label">Product Image</label>
                <input type="file" className="form-input" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
              </div>
              <button type="submit" className="btn btn-primary" id="product-submit-btn">
                {editingId ? '💾 Update Product' : '➕ Add Product'}
              </button>
            </form>
          </div>
        )}

        {/* Products Table */}
        {loading ? (
          <div className="spinner-container"><div className="spinner"></div></div>
        ) : products.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🛍️</div><h3>No products yet</h3><p>Add your first product above.</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} id={`product-row-${p._id}`}>
                    <td>
                      {p.image
                        ? <img src={p.image} alt={p.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                        : <span style={{ fontSize: '1.5rem' }}>🛍️</span>
                      }
                    </td>
                    <td style={{ fontWeight: '600' }}>{p.name}</td>
                    <td><span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{p.category}</span></td>
                    <td style={{ color: 'var(--primary)', fontWeight: '700' }}>₹{p.price}</td>
                    <td>{p.stock}</td>
                    <td>
                      <span className={`badge ${p.isAvailable ? 'badge-success' : 'badge-danger'}`}>
                        {p.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleEdit(p)} className="btn btn-secondary btn-sm" id={`edit-product-${p._id}`}>✏️ Edit</button>
                        <button onClick={() => handleDelete(p._id)} className="btn btn-danger btn-sm" id={`delete-product-${p._id}`}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopProducts;
