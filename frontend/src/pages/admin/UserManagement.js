import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Edit, Trash2, ShieldCheck, Users } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/admin/users');
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await axios.delete(`/api/admin/users/${id}`);
      fetchUsers();
    } catch (error) {
      alert('Failed to delete user');
    }
  };

  const handleEdit = (user) => {
    setEditingUser({ ...user });
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/admin/users/${editingUser.id}`, {
        first_name: editingUser.first_name,
        last_name: editingUser.last_name,
        role: editingUser.role,
      });
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      alert('Failed to update user');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [u.first_name, u.last_name, u.email].filter(Boolean).join(' ').toLowerCase().includes(q);
  });

  const getInitials = (first, last) => `${first?.charAt(0) || ''}${last?.charAt(0) || ''}`.toUpperCase();

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <>
      <AdminPageHeader
        title="Users Management"
        subtitle="Manage platform users, roles, and permissions"
        actions={
          <div className="fp-admin-page-head__actions">
            <div className="fp-admin-kpi">
              <div className="fp-admin-kpi__label">Total</div>
              <div className="fp-admin-kpi__val">{users.length}</div>
            </div>
            <div className="fp-admin-kpi">
              <div className="fp-admin-kpi__label">Admins</div>
              <div className="fp-admin-kpi__val">{users.filter(u => u.role === 'admin').length}</div>
            </div>
            <div className="fp-admin-kpi">
              <div className="fp-admin-kpi__label">Fans</div>
              <div className="fp-admin-kpi__val">{users.filter(u => u.role === 'fan').length}</div>
            </div>
          </div>
        }
      />

      <div className="fp-admin-card">
        <div className="fp-admin-card__toolbar">
          <div className="fp-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="fp-search-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="button" className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm" aria-label="Filter">
            <Filter size={16} />
          </button>
        </div>

        <div className="fp-admin-table-wrap">
          <table className="fp-admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Registration Date</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="fp-admin-table__cell-main">
                      <div className="fp-icon-box">
                        {getInitials(user.first_name, user.last_name)}
                      </div>
                      <div>
                        <div className="fp-admin-table__cell-title">{user.first_name} {user.last_name}</div>
                        <div className="fp-admin-table__cell-muted">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {user.role === 'admin' ? (
                      <span className="fp-badge fp-badge--gold">
                        <ShieldCheck size={16} /> Admin
                      </span>
                    ) : (
                      <span className="fp-badge fp-badge--green">
                        <Users size={16} /> Fan
                      </span>
                    )}
                  </td>
                  <td className="fp-admin-table__cell-muted">
                    {new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="fp-admin-table__actions">
                    <div className="fp-admin-table__actions-group">
                      <button
                        type="button"
                        onClick={() => handleEdit(user)}
                        className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm"
                        aria-label="Edit user"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user.id)}
                        className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                        aria-label="Delete user"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="fp-empty-state">
            <Users size={48} />
            <p>{searchQuery ? 'No users match your search' : 'No users found'}</p>
          </div>
        )}

        <div className="fp-admin-card__foot">
          <span>Showing {filteredUsers.length} of {users.length} users</span>
        </div>
      </div>

      {showModal && editingUser && (
        <div className="fp-modal-overlay" onClick={handleCloseModal}>
          <div className="fp-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="fp-modal__title">Edit User</h2>
            <form onSubmit={handleUpdate}>
              <div className="fp-admin-grid-2">
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="user-first-name">First Name</label>
                  <input
                    id="user-first-name"
                    type="text"
                    value={editingUser.first_name}
                    onChange={e => setEditingUser({ ...editingUser, first_name: e.target.value })}
                    className="fp-form-input"
                    required
                  />
                </div>
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="user-last-name">Last Name</label>
                  <input
                    id="user-last-name"
                    type="text"
                    value={editingUser.last_name}
                    onChange={e => setEditingUser({ ...editingUser, last_name: e.target.value })}
                    className="fp-form-input"
                    required
                  />
                </div>
              </div>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="user-role">Role</label>
                <select
                  id="user-role"
                  value={editingUser.role}
                  onChange={e => setEditingUser({ ...editingUser, role: e.target.value })}
                  className="fp-select"
                >
                  <option value="fan">Fan</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="fp-modal__actions">
                <button type="button" onClick={handleCloseModal} className="fp-btn fp-btn--outline">
                  Cancel
                </button>
                <button type="submit" className="fp-btn fp-btn--primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserManagement;
