const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to protect routes
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Get user from token
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: `Account is ${user.status}. Please contact administrator.`
      });
    }

    // Add user to request object
    req.user = decoded;
    req.userData = user;
    next();

  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error in authentication.'
    });
  }
};

// Middleware to check role permissions
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

// Middleware to check specific permissions
const checkPermission = (permission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Authentication required.'
        });
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found.'
        });
      }

      if (!user.permissions.includes(permission)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. ${permission} permission required.`
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error in permission check.'
      });
    }
  };
};

// Middleware to check multiple permissions (any of them)
const checkAnyPermission = (...permissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Authentication required.'
        });
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found.'
        });
      }

      const hasPermission = permissions.some(permission => 
        user.permissions.includes(permission)
      );

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: `Access denied. One of the following permissions required: ${permissions.join(', ')}`
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error in permission check.'
      });
    }
  };
};

// Middleware to check if user can access specific course
const canAccessCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const user = req.userData;

    // Super admins and admins can access all courses
    if (['super_admin', 'admin'].includes(user.role)) {
      return next();
    }

    // For other roles, check if course is assigned to them
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.'
      });
    }

    // Check if course targets user's role
    if (course.targetRoles && course.targetRoles.length > 0) {
      if (!course.targetRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Course not available for your role.'
        });
      }
    }

    // Check if course targets user's department
    if (course.targetDepartments && course.targetDepartments.length > 0) {
      if (!course.targetDepartments.includes(user.department)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Course not available for your department.'
        });
      }
    }

    next();
  } catch (error) {
    console.error('Course access check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in course access check.'
    });
  }
};

// Middleware to check if user can manage another user
const canManageUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const currentUser = req.userData;

    // Super admins can manage all users
    if (currentUser.role === 'super_admin') {
      return next();
    }

    // Admins can manage all users except super admins
    if (currentUser.role === 'admin') {
      const targetUser = await User.findById(userId);
      if (targetUser && targetUser.role === 'super_admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Cannot manage super admin users.'
        });
      }
      return next();
    }

    // Training unit admins can only manage general users
    if (currentUser.role === 'training_unit_admin') {
      const targetUser = await User.findById(userId);
      if (targetUser && targetUser.role !== 'general_user') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Can only manage general users.'
        });
      }
      return next();
    }

    // General users cannot manage other users
    return res.status(403).json({
      success: false,
      message: 'Access denied. Insufficient permissions.'
    });

  } catch (error) {
    console.error('User management check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in user management check.'
    });
  }
};

module.exports = {
  protect,
  authorize,
  checkPermission,
  checkAnyPermission,
  canAccessCourse,
  canManageUser
}; 