import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Register.css';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'sailor' as 'officer' | 'sailor' | 'admin' | 'civilian',
    rank: '',
    department: '',
    serviceNumber: ''
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (formData.role === 'officer' && !formData.rank) {
      setError('Rank is required for officers');
      return;
    }

    if (formData.role === 'sailor' && !formData.rank) {
      setError('Rank is required for sailors');
      return;
    }

    const success = await register(formData);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Email already exists or registration failed');
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'officer':
        return 'Commissioned officers with leadership responsibilities';
      case 'sailor':
        return 'Enlisted personnel serving in various capacities';
      case 'admin':
        return 'Administrative staff with system access';
      case 'civilian':
        return 'Civilian employees and contractors';
      default:
        return '';
    }
  };

  return (
    <div className="register-container">
      <div className="register-background">
        <div className="navy-pattern"></div>
      </div>
      
      <div className="register-content">
        <div className="register-header">
          <div className="navy-logo">
            <div className="anchor-icon">⚓</div>
            <h1>Indian Navy</h1>
          </div>
          <p className="register-subtitle">Personnel Registration Portal</p>
        </div>

        <div className="card register-card">
          <h2>Create Account</h2>
          <p className="register-description">
            Register for access to the Indian Navy digital platform
          </p>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Username *
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className={`form-input ${error ? 'error' : ''}`}
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className={`form-input ${error ? 'error' : ''}`}
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="role" className="form-label">
                Role *
              </label>
              <select
                id="role"
                name="role"
                className="form-input"
                value={formData.role}
                onChange={handleInputChange}
                required
              >
                <option value="sailor">Sailor</option>
                <option value="officer">Officer</option>
                <option value="admin">Administrator</option>
                <option value="civilian">Civilian</option>
              </select>
              <p className="role-description">{getRoleDescription(formData.role)}</p>
            </div>

            {(formData.role === 'officer' || formData.role === 'sailor') && (
              <>
                <div className="form-group">
                  <label htmlFor="rank" className="form-label">
                    Rank *
                  </label>
                  <input
                    type="text"
                    id="rank"
                    name="rank"
                    className={`form-input ${error ? 'error' : ''}`}
                    value={formData.rank}
                    onChange={handleInputChange}
                    placeholder="Enter your rank"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="department" className="form-label">
                    Department
                  </label>
                  <input
                    type="text"
                    id="department"
                    name="department"
                    className="form-input"
                    value={formData.department}
                    onChange={handleInputChange}
                    placeholder="Enter your department"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="serviceNumber" className="form-label">
                    Service Number
                  </label>
                  <input
                    type="text"
                    id="serviceNumber"
                    name="serviceNumber"
                    className="form-input"
                    value={formData.serviceNumber}
                    onChange={handleInputChange}
                    placeholder="Enter your service number"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password *
              </label>
              <div className="password-input-container">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  className={`form-input ${error ? 'error' : ''}`}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password *
              </label>
              <div className="password-input-container">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  className={`form-input ${error ? 'error' : ''}`}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary register-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="register-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="link-primary">
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        <div className="register-footer-text">
          <p>© 2024 Indian Navy. All rights reserved.</p>
          <p>Secure registration for authorized personnel only</p>
        </div>
      </div>
    </div>
  );
};

export default Register; 