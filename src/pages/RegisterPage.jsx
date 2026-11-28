import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, UserPlus } from 'lucide-react';
import { userApi } from '../api/userApi';
import { extractErrorMessage } from '../api/http';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    contact: '',
    role: 'USER',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.contact.trim())) {
      showToast('Contact must be a 10-digit number starting with 6, 7, 8, or 9.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await userApi.register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        contact: form.contact.trim(),
      });
      showToast('Account created! You can now sign in.', 'success');
      navigate('/login');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Registration failed'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <div className="auth-card__icon">
            <GraduationCap size={28} />
          </div>
          <h1>Create Account</h1>
          <p>Register for EduAssess exams and instant scoring</p>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              required
              placeholder="Aarav Sharma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              required
              placeholder="aarav@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Contact Number (10 digits)</span>
            <input
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              placeholder="9876543210"
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              required
              minLength={4}
              placeholder="Choose a password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Role</span>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="USER">Student (USER)</option>
              <option value="ADMIN">Administrator (ADMIN)</option>
            </select>
          </label>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            <UserPlus size={18} />
            <span>{submitting ? 'Creating account...' : 'Register'}</span>
          </button>
        </form>

        <div className="auth-card__footer">
          Already registered? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
