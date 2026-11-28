import { useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { userApi } from '../api/userApi';
import { extractErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userApi.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load users'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id) => {
    if (id === currentUser?.id) {
      showToast('You cannot delete your own active session account.', 'error');
      return;
    }
    if (!window.confirm(`Delete User #${id}?`)) return;
    try {
      await userApi.deleteUser(id);
      showToast('User deleted.', 'success');
      await loadUsers();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete user'), 'error');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>User Directory</h1>
          <p className="muted">Registered students and administrators in UserService.</p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={loadUsers} disabled={loading}>
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="card empty-state">Loading users...</div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.contact}</td>
                  <td>
                    <StatusBadge value={u.role} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      disabled={u.id === currentUser?.id}
                      onClick={() => handleDelete(u.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
