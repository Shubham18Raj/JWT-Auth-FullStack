import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboard } from '../services/api';
import AdminPanel from '../components/AdminPanel';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const username = localStorage.getItem('username');
  const role = localStorage.getItem('role');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await getDashboard();
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard data. Your session may have expired.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Navigation Bar */}
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <span className="nav-logo">🔒</span>
          <span className="nav-title">SecureApp</span>
        </div>
        <div className="nav-user">
          <span className="nav-username">
            {role === 'ROLE_ADMIN' ? '🛡️' : '👤'} {username}
          </span>
          <span className={`role-badge ${role === 'ROLE_ADMIN' ? 'admin' : 'user'}`}>
            {role === 'ROLE_ADMIN' ? 'Admin' : 'User'}
          </span>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="dashboard-main">
        {error && (
          <div className="error-message">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Welcome Card */}
        <div className="welcome-card">
          <h1>{dashboardData?.message || `Welcome, ${username}!`}</h1>
          <p className="welcome-subtitle">
            You are logged in as <strong>{role === 'ROLE_ADMIN' ? 'Administrator' : 'Standard User'}</strong>
          </p>
        </div>

        {/* Dashboard Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👤</div>
            <div className="stat-info">
              <h3>Username</h3>
              <p>{dashboardData?.username || username}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏷️</div>
            <div className="stat-info">
              <h3>Role</h3>
              <p>{dashboardData?.role || role}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔑</div>
            <div className="stat-info">
              <h3>Auth Status</h3>
              <p className="status-active">Authenticated</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🕐</div>
            <div className="stat-info">
              <h3>Session</h3>
              <p>Active</p>
            </div>
          </div>
        </div>

        {/* RBAC: Admin Panel - Only visible for ROLE_ADMIN */}
        {role === 'ROLE_ADMIN' && <AdminPanel />}
      </main>
    </div>
  );
};

export default DashboardPage;
