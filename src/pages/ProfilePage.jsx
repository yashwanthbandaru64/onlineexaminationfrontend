import { useState } from 'react';
import { Save } from 'lucide-react';
import { userApi } from '../api/userApi';
import { extractErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, updateSessionUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    contact: user?.contact || '',
    password: '',
    role: user?.role || 'USER',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.password) {
      showToast('Enter your current or new password to save profile changes.', 'error');
      return;
    }
    setSaving(true);
    try {
      const updated = await userApi.updateUser(user.id, form);
      updateSessionUser(updated);
      setForm((prev) => ({ ...prev, password: '' }));
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update profile'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p className="muted">Update your account details below.</p>
        </div>
      </div>

      <form className="card form-stack" style={{ maxWidth: '520px' }} onSubmit={handleSave}>
        <h3>Account Profile (ID #{user?.id})</h3>
        <label className="field">
          <span>Full Name</span>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Contact</span>
          <input
            type="tel"
            required
            pattern="[6-9][0-9]{9}"
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Password (required to confirm update)</span>
          <input
            type="password"
            required
            placeholder="Current or new password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          <Save size={16} />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </form>
    </div>
  );
}
