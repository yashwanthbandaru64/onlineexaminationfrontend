import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to={isAdmin ? '/admin/exams' : '/dashboard'} className="brand">
          <span className="brand__logo">
            <GraduationCap size={22} />
          </span>
          <div>
            <div className="brand__name">EduAssess</div>
            <div className="brand__tag">Exam &amp; Auto-Eval</div>
          </div>
        </Link>

        <nav className="nav-list">
          {!isAdmin && (
            <>
              <NavLink to="/dashboard" className="nav-item">
                <LayoutDashboard size={18} />
                <span>Available Exams</span>
              </NavLink>
              <NavLink to="/results" className="nav-item">
                <Award size={18} />
                <span>My Results</span>
              </NavLink>
            </>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin/exams" className="nav-item">
                <BookOpen size={18} />
                <span>Manage Exams</span>
              </NavLink>
              <NavLink to="/admin/submissions" className="nav-item">
                <ClipboardCheck size={18} />
                <span>Submissions &amp; Eval</span>
              </NavLink>
              <NavLink to="/admin/users" className="nav-item">
                <Users size={18} />
                <span>Users</span>
              </NavLink>
              <div className="nav-divider">Student Preview</div>
              <NavLink to="/dashboard" className="nav-item">
                <LayoutDashboard size={18} />
                <span>Student View</span>
              </NavLink>
            </>
          )}

          <NavLink to="/profile" className="nav-item">
            <Settings size={18} />
            <span>Profile</span>
          </NavLink>
        </nav>

        <div className="sidebar__footer">
          <div className="user-chip">
            <div className="user-chip__avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <div className="user-chip__meta">
              <div className="user-chip__name">{user?.name}</div>
              <div className="user-chip__role">{user?.role}</div>
            </div>
          </div>
          <button type="button" className="btn btn--ghost btn--full" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
