/**
 * AdminPanel component
 * Only rendered when the authenticated user has ROLE_ADMIN
 */
const AdminPanel = () => {
  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <span className="admin-icon">🛡️</span>
        <h3>Admin Control Panel</h3>
      </div>
      <p className="admin-description">
        You have elevated privileges. As an administrator, you can manage users,
        view system analytics, configure application settings, and access
        restricted administrative functions.
      </p>
      <div className="admin-actions">
        <button className="admin-btn" onClick={() => alert('Admin action: Manage Users panel opened!')}>
          👥 Manage Users
        </button>
        <button className="admin-btn secondary" onClick={() => alert('Admin action: System Settings opened!')}>
          ⚙️ System Settings
        </button>
        <button className="admin-btn danger" onClick={() => alert('Admin action: View Audit Logs!')}>
          📋 Audit Logs
        </button>
      </div>
    </div>
  );
};

export default AdminPanel;
