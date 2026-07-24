import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api/admin';

const AdminShops = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const fetchShops = () => {
    adminAPI.getShops()
      .then(({ data }) => setShops(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchShops(); }, []);

  const handleApprove = async (id, approve) => {
    try {
      const { data } = await adminAPI.approveShop(id, approve);
      setMsg(data.message);
      fetchShops();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const pending = shops.filter((s) => !s.isApproved);
  const approved = shops.filter((s) => s.isApproved);

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1.5rem' }}>🏪 Manage Shops</h1>
      {msg && <div className="alert alert-info">{msg}</div>}

      {loading ? (
        <div className="spinner-container"><div className="spinner"></div></div>
      ) : (
        <>
          {/* Pending */}
          {pending.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--warning)' }}>
                ⏳ Pending Approval ({pending.length})
              </h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Shop Name</th>
                      <th>Category</th>
                      <th>Owner</th>
                      <th>Registered</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((shop) => (
                      <tr key={shop._id} id={`pending-shop-${shop._id}`}>
                        <td style={{ fontWeight: '600' }}>{shop.name}</td>
                        <td><span className="badge badge-primary">{shop.category}</span></td>
                        <td style={{ color: 'var(--text-muted)' }}>{shop.owner?.name}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          {new Date(shop.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => handleApprove(shop._id, true)} className="btn btn-success btn-sm" id={`approve-shop-${shop._id}`}>✅ Approve</button>
                            <button onClick={() => handleApprove(shop._id, false)} className="btn btn-danger btn-sm" id={`reject-shop-${shop._id}`}>❌ Reject</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Approved */}
          <h2 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem' }}>
            ✅ Approved Shops ({approved.length})
          </h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Shop Name</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {approved.map((shop) => (
                  <tr key={shop._id} id={`shop-row-${shop._id}`}>
                    <td style={{ fontWeight: '600' }}>{shop.name}</td>
                    <td><span className="badge badge-primary">{shop.category}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{shop.owner?.name}</td>
                    <td>⭐ {shop.rating || '—'}</td>
                    <td><span className={`badge ${shop.isOpen ? 'badge-success' : 'badge-neutral'}`}>{shop.isOpen ? 'Open' : 'Closed'}</span></td>
                    <td>
                      <button onClick={() => handleApprove(shop._id, false)} className="btn btn-danger btn-sm" id={`revoke-shop-${shop._id}`}>Revoke</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminShops;
