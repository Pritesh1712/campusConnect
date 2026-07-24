import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api/admin';

const ROLE_COLORS = {
  shopkeeper: 'badge-primary',
  user: 'badge-info',
  delivery: 'badge-warning',
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('info');

  const fetchUsers = () => {
    adminAPI.getUsers()
      .then(({ data }) => setUsers(data))  // API already excludes admins
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggleBlock = async (id) => {
    try {
      const { data } = await adminAPI.toggleBlockUser(id);
      setMsg(data.message);
      setMsgType('success');
      fetchUsers();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
      setMsgType('error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user permanently? This cannot be undone.')) return;
    try {
      await adminAPI.deleteUser(id);
      setMsg('✅ User deleted successfully');
      setMsgType('success');
      fetchUsers();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error deleting user');
      setMsgType('error');
    }
  };

  // Group users by role for a cleaner view
  const shopkeepers = users.filter(u => u.role === 'shopkeeper');
  const regularUsers = users.filter(u => u.role === 'user');
  const deliveryPersons = users.filter(u => u.role === 'delivery');

  const UserTable = ({ list, title, icon }) => {
    if (list.length === 0) return null;
    return (
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
          {icon} {title} ({list.length})
        </h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => (
                <tr key={u._id} id={`user-row-${u._id}`}>
                  <td style={{ fontWeight: '600' }}>{u.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td>
                    <span className={`badge ${u.isBlocked ? 'badge-danger' : 'badge-success'}`}>
                      {u.isBlocked ? '🔴 Blocked' : '🟢 Active'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleToggleBlock(u._id)}
                        className={`btn btn-sm ${u.isBlocked ? 'btn-success' : 'btn-secondary'}`}
                        id={`block-user-${u._id}`}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      <button
                        onClick={() => handleDelete(u._id)}
                        className="btn btn-danger btn-sm"
                        id={`delete-user-${u._id}`}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '800' }}>👥 Manage Users</h1>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Total: {users.length} non-admin users
        </span>
      </div>

      {/* Note about admin protection */}
      <div className="alert alert-info" style={{ marginBottom: '1.5rem', fontSize: '0.85rem' }}>
        🛡️ <strong>Admin accounts are protected</strong> — they are hidden from this list and cannot be blocked or deleted.
      </div>

      {msg && (
        <div className={`alert ${msgType === 'error' ? 'alert-error' : 'alert-success'}`} style={{ marginBottom: '1rem' }}>
          {msg}
        </div>
      )}

      {loading ? (
        <div className="spinner-container"><div className="spinner"></div></div>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No users registered yet</h3>
        </div>
      ) : (
        <>
          <UserTable list={regularUsers} title="Students / Buyers" icon="🛒" />
          <UserTable list={shopkeepers} title="Shopkeepers" icon="🏪" />
          <UserTable list={deliveryPersons} title="Delivery Persons" icon="🚴" />
        </>
      )}
    </div>
  );
};

export default AdminUsers;
