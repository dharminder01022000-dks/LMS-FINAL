import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return '#dc3545';
      case 'officer':
        return '#28a745';
      case 'sailor':
        return '#007bff';
      case 'civilian':
        return '#6c757d';
      default:
        return '#6c757d';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return '👑';
      case 'officer':
        return '⭐';
      case 'sailor':
        return '⚓';
      case 'civilian':
        return '👤';
      default:
        return '👤';
    }
  };

  const getRolePermissions = (role: string) => {
    switch (role) {
      case 'admin':
        return [
          'Full system access',
          'User management',
          'System configuration',
          'Security settings',
          'Reports and analytics',
          'Database administration',
          'Network monitoring',
          'Backup and recovery'
        ];
      case 'officer':
        return [
          'Command operations',
          'Personnel management',
          'Mission planning',
          'Training coordination',
          'Performance reviews',
          'Equipment management',
          'Strategic planning'
        ];
      case 'sailor':
        return [
          'Personal records',
          'Training modules',
          'Equipment access',
          'Communication tools',
          'Leave management',
          'Performance tracking',
          'Safety protocols'
        ];
      case 'civilian':
        return [
          'Limited system access',
          'Document management',
          'Communication tools',
          'Personal information',
          'Basic reporting'
        ];
      default:
        return [];
    }
  };

  const getAdminActions = () => [
    { icon: '👥', label: 'User Management', description: 'Manage all users and permissions' },
    { icon: '⚙️', label: 'System Settings', description: 'Configure system parameters' },
    { icon: '🔒', label: 'Security Center', description: 'Monitor security and access logs' },
    { icon: '📊', label: 'Analytics', description: 'View system analytics and reports' },
    { icon: '🗄️', label: 'Database Admin', description: 'Database management and backup' },
    { icon: '🌐', label: 'Network Monitor', description: 'Monitor network status and performance' },
    { icon: '📋', label: 'Audit Logs', description: 'View system audit trails' },
    { icon: '🛡️', label: 'Security Policy', description: 'Manage security policies and rules' }
  ];

  const getUserActions = () => [
    { icon: '📋', label: 'View Reports', description: 'Access your reports and documents' },
    { icon: '👥', label: 'Personnel', description: 'View personnel information' },
    { icon: '📚', label: 'Training', description: 'Access training modules and courses' },
    { icon: '⚙️', label: 'Settings', description: 'Manage your account settings' },
    { icon: '📞', label: 'Communications', description: 'Access communication tools' },
    { icon: '📊', label: 'Analytics', description: 'View your performance analytics' }
  ];

  const getSystemStats = () => ({
    totalUsers: 1247,
    activeUsers: 892,
    systemUptime: '99.8%',
    lastBackup: '2 hours ago',
    securityAlerts: user?.role === 'admin' ? 3 : 0,
    pendingTasks: user?.role === 'admin' ? 15 : 2
  });

  if (!user) {
    return <div>Loading...</div>;
  }

  const isAdmin = user.role === 'admin';
  const stats = getSystemStats();

  return (
    <div className="dashboard-container">
      <div className="dashboard-background">
        <div className="navy-pattern"></div>
      </div>
      
      <div className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <div className="navy-logo">
              <div className="anchor-icon">⚓</div>
              <h1>Indian Navy</h1>
            </div>
          </div>
          <div className="header-right">
            <div className="user-info">
              <span className="user-name">{user.username}</span>
              <span className="user-role" style={{ color: getRoleColor(user.role) }}>
                {getRoleIcon(user.role)} {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary logout-btn">
              Logout
            </button>
          </div>
        </header>

        <main className="dashboard-main">
          <div className="welcome-section">
            <h2>Welcome, {user.username}!</h2>
            <p>Access your Indian Navy digital workspace</p>
            {isAdmin && (
              <div className="admin-badge">
                <span>🔴 ADMINISTRATOR ACCESS</span>
              </div>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="dashboard-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </button>
            <button 
              className={`tab-btn ${activeTab === 'actions' ? 'active' : ''}`}
              onClick={() => setActiveTab('actions')}
            >
              ⚡ Quick Actions
            </button>
            <button 
              className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              👤 Profile
            </button>
            {isAdmin && (
              <button 
                className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setActiveTab('admin')}
              >
                👑 Admin Panel
              </button>
            )}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="dashboard-grid">
              <div className="stats-card card">
                <h3>System Statistics</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-label">Total Users</span>
                    <span className="stat-value">{stats.totalUsers}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Active Users</span>
                    <span className="stat-value">{stats.activeUsers}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">System Uptime</span>
                    <span className="stat-value">{stats.systemUptime}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Last Backup</span>
                    <span className="stat-value">{stats.lastBackup}</span>
                  </div>
                  {isAdmin && (
                    <>
                      <div className="stat-item alert">
                        <span className="stat-label">Security Alerts</span>
                        <span className="stat-value">{stats.securityAlerts}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Pending Tasks</span>
                        <span className="stat-value">{stats.pendingTasks}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="permissions-card card">
                <h3>Your Permissions</h3>
                <div className="permissions-list">
                  {getRolePermissions(user.role).map((permission, index) => (
                    <div key={index} className="permission-item">
                      <span className="permission-icon">✓</span>
                      <span>{permission}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="system-status-card card">
                <h3>System Status</h3>
                <div className="status-items">
                  <div className="status-item">
                    <span className="status-label">Database:</span>
                    <span className="status-value online">Online</span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Security:</span>
                    <span className="status-value online">Active</span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Network:</span>
                    <span className="status-value online">Connected</span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Last Update:</span>
                    <span className="status-value">{new Date().toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions Tab */}
          {activeTab === 'actions' && (
            <div className="dashboard-grid">
              <div className="quick-actions-card card">
                <h3>Quick Actions</h3>
                <div className="actions-grid">
                  {(isAdmin ? getAdminActions() : getUserActions()).map((action, index) => (
                    <button key={index} className="action-btn">
                      <span className="action-icon">{action.icon}</span>
                      <span className="action-label">{action.label}</span>
                      <span className="action-description">{action.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="dashboard-grid">
              <div className="profile-card card">
                <h3>Profile Information</h3>
                <div className="profile-info">
                  <div className="info-item">
                    <label>Username:</label>
                    <span>{user.username}</span>
                  </div>
                  <div className="info-item">
                    <label>Email:</label>
                    <span>{user.email}</span>
                  </div>
                  <div className="info-item">
                    <label>Role:</label>
                    <span style={{ color: getRoleColor(user.role) }}>
                      {getRoleIcon(user.role)} {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </div>
                  {user.rank && (
                    <div className="info-item">
                      <label>Rank:</label>
                      <span>{user.rank}</span>
                    </div>
                  )}
                  {user.department && (
                    <div className="info-item">
                      <label>Department:</label>
                      <span>{user.department}</span>
                    </div>
                  )}
                  {user.serviceNumber && (
                    <div className="info-item">
                      <label>Service Number:</label>
                      <span>{user.serviceNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Admin Panel Tab */}
          {activeTab === 'admin' && isAdmin && (
            <div className="dashboard-grid">
              <div className="admin-panel-card card">
                <h3>🔴 Administrator Control Panel</h3>
                <div className="admin-controls">
                                     <div className="admin-section">
                     <h4>User Management</h4>
                     <div className="admin-actions">
                       <button 
                         className="admin-btn"
                         onClick={() => navigate('/admin/users')}
                       >
                         👥 View All Users
                       </button>
                       <button className="admin-btn">➕ Add New User</button>
                       <button className="admin-btn">✏️ Edit Permissions</button>
                       <button className="admin-btn">❌ Deactivate User</button>
                     </div>
                   </div>
                  
                  <div className="admin-section">
                    <h4>System Administration</h4>
                    <div className="admin-actions">
                      <button className="admin-btn">⚙️ System Configuration</button>
                      <button className="admin-btn">🔒 Security Settings</button>
                      <button className="admin-btn">🗄️ Database Management</button>
                      <button className="admin-btn">📊 System Analytics</button>
                    </div>
                  </div>
                  
                  <div className="admin-section">
                    <h4>Monitoring & Alerts</h4>
                    <div className="admin-actions">
                      <button className="admin-btn">🚨 Security Alerts ({stats.securityAlerts})</button>
                      <button className="admin-btn">📈 Performance Monitor</button>
                      <button className="admin-btn">🌐 Network Status</button>
                      <button className="admin-btn">📋 Audit Logs</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="dashboard-footer">
          <p>© 2024 Indian Navy. Secure access for authorized personnel only.</p>
          {isAdmin && (
            <p className="admin-footer">🔴 Administrator Mode Active</p>
          )}
        </footer>
      </div>
    </div>
  );
};

export default Dashboard; 