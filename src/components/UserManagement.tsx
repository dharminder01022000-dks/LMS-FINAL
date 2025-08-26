import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './UserManagement.css';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'officer' | 'sailor' | 'admin' | 'civilian';
  rank?: string;
  department?: string;
  serviceNumber?: string;
  status: 'active' | 'inactive';
  lastLogin?: string;
}

const UserManagement: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Mock user data for demonstration
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      username: 'admiral.singh',
      email: 'admiral.singh@indiannavy.gov.in',
      role: 'admin',
      rank: 'Admiral',
      department: 'Naval Headquarters',
      serviceNumber: 'NH001',
      status: 'active',
      lastLogin: '2024-01-15 10:30:00'
    },
    {
      id: '2',
      username: 'captain.kumar',
      email: 'captain.kumar@indiannavy.gov.in',
      role: 'officer',
      rank: 'Captain',
      department: 'Western Naval Command',
      serviceNumber: 'WNC001',
      status: 'active',
      lastLogin: '2024-01-15 09:15:00'
    },
    {
      id: '3',
      username: 'sailor.verma',
      email: 'sailor.verma@indiannavy.gov.in',
      role: 'sailor',
      rank: 'Leading Seaman',
      department: 'Eastern Naval Command',
      serviceNumber: 'ENC001',
      status: 'active',
      lastLogin: '2024-01-15 08:45:00'
    },
    {
      id: '4',
      username: 'civilian.rao',
      email: 'civilian.rao@indiannavy.gov.in',
      role: 'civilian',
      department: 'Administrative Services',
      status: 'inactive',
      lastLogin: '2024-01-10 16:20:00'
    },
    {
      id: '5',
      username: 'commander.sharma',
      email: 'commander.sharma@indiannavy.gov.in',
      role: 'officer',
      rank: 'Commander',
      department: 'Southern Naval Command',
      serviceNumber: 'SNC001',
      status: 'active',
      lastLogin: '2024-01-15 11:00:00'
    }
  ]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.rank && user.rank.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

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

  const handleStatusToggle = (userId: string) => {
    setUsers(users.map(u => 
      u.id === userId 
        ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' }
        : u
    ));
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h2>👥 User Management</h2>
        <p>Manage all users in the Indian Navy system</p>
      </div>

      <div className="user-management-controls">
        <div className="search-section">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-section">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="officer">Officer</option>
            <option value="sailor">Sailor</option>
            <option value="civilian">Civilian</option>
          </select>
        </div>

        <button className="btn btn-primary add-user-btn">
          ➕ Add New User
        </button>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id} className={user.status === 'inactive' ? 'inactive-user' : ''}>
                <td>
                  <div className="user-info">
                    <div className="user-details">
                      <strong>{user.username}</strong>
                      <span className="user-email">{user.email}</span>
                      {user.rank && <span className="user-rank">{user.rank}</span>}
                    </div>
                  </div>
                </td>
                <td>
                  <span 
                    className="role-badge"
                    style={{ backgroundColor: getRoleColor(user.role) }}
                  >
                    {getRoleIcon(user.role)} {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                </td>
                <td>{user.department || '-'}</td>
                <td>
                  <span className={`status-badge ${user.status}`}>
                    {user.status === 'active' ? '🟢 Active' : '🔴 Inactive'}
                  </span>
                </td>
                <td>{user.lastLogin || 'Never'}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="action-btn edit-btn"
                      onClick={() => setSelectedUser(user)}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      className="action-btn toggle-btn"
                      onClick={() => handleStatusToggle(user.id)}
                    >
                      {user.status === 'active' ? '🔴 Deactivate' : '🟢 Activate'}
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={() => handleDeleteUser(user.id)}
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

      <div className="user-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <span className="stat-number">{users.length}</span>
        </div>
        <div className="stat-card">
          <h3>Active Users</h3>
          <span className="stat-number">{users.filter(u => u.status === 'active').length}</span>
        </div>
        <div className="stat-card">
          <h3>Inactive Users</h3>
          <span className="stat-number">{users.filter(u => u.status === 'inactive').length}</span>
        </div>
        <div className="stat-card">
          <h3>Admins</h3>
          <span className="stat-number">{users.filter(u => u.role === 'admin').length}</span>
        </div>
      </div>
    </div>
  );
};

export default UserManagement; 