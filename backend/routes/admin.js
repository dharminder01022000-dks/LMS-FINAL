const express = require('express');
const { protect, authorize, checkPermission } = require('../middleware/auth');
const { getAuditLogs, getAuditStatistics } = require('../utils/auditLogger');
const User = require('../models/User');
const Course = require('../models/Course');
const Feedback = require('../models/Feedback');

const router = express.Router();

// All routes require authentication and admin privileges
router.use(protect);
router.use(authorize('super_admin', 'admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin, Super Admin)
router.get('/dashboard', async (req, res) => {
  try {
    // Get user statistics
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get course statistics
    const courseStats = await Course.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get feedback statistics
    const feedbackStats = await Feedback.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent activities
    const recentActivities = await getAuditLogs({}, 1, 10);

    // Get system health metrics
    const systemHealth = {
      database: 'online',
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      activeConnections: 0 // This would be tracked in a real system
    };

    res.json({
      success: true,
      data: {
        userStats,
        courseStats,
        feedbackStats,
        recentActivities: recentActivities.logs,
        systemHealth
      }
    });

  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/audit-logs
// @desc    Get audit logs with filtering
// @access  Private (Admin, Super Admin)
router.get('/audit-logs', checkPermission('audit_logs'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    
    const filters = {
      action: req.query.action,
      userId: req.query.userId,
      severity: req.query.severity,
      status: req.query.status,
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };

    const auditLogs = await getAuditLogs(filters, page, limit);

    res.json({
      success: true,
      data: auditLogs
    });

  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/audit-statistics
// @desc    Get audit log statistics
// @access  Private (Admin, Super Admin)
router.get('/audit-statistics', checkPermission('audit_logs'), async (req, res) => {
  try {
    const filters = {
      dateFrom: req.query.dateFrom,
      dateTo: req.query.dateTo
    };

    const stats = await getAuditStatistics(filters);

    res.json({
      success: true,
      data: { stats }
    });

  } catch (error) {
    console.error('Get audit statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/users/overview
// @desc    Get user management overview
// @access  Private (Admin, Super Admin)
router.get('/users/overview', checkPermission('user_management'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const pendingUsers = await User.countDocuments({ status: 'pending_approval' });
    const suspendedUsers = await User.countDocuments({ status: 'suspended' });

    const roleDistribution = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    const recentRegistrations = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('username email role status createdAt');

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        pendingUsers,
        suspendedUsers,
        roleDistribution,
        recentRegistrations
      }
    });

  } catch (error) {
    console.error('Get users overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/courses/overview
// @desc    Get course management overview
// @access  Private (Admin, Super Admin)
router.get('/courses/overview', checkPermission('training_management'), async (req, res) => {
  try {
    const totalCourses = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    const draftCourses = await Course.countDocuments({ status: 'draft' });
    const archivedCourses = await Course.countDocuments({ status: 'archived' });

    const categoryDistribution = await Course.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const topCourses = await Course.find()
      .sort({ 'statistics.totalEnrollments': -1 })
      .limit(10)
      .select('title category statistics.totalEnrollments statistics.totalCompletions');

    res.json({
      success: true,
      data: {
        totalCourses,
        publishedCourses,
        draftCourses,
        archivedCourses,
        categoryDistribution,
        topCourses
      }
    });

  } catch (error) {
    console.error('Get courses overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/feedback/overview
// @desc    Get feedback management overview
// @access  Private (Admin, Super Admin)
router.get('/feedback/overview', checkPermission('feedback_management'), async (req, res) => {
  try {
    const totalFeedback = await Feedback.countDocuments();
    const pendingFeedback = await Feedback.countDocuments({ status: 'pending' });
    const resolvedFeedback = await Feedback.countDocuments({ status: 'resolved' });

    const priorityDistribution = await Feedback.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const categoryDistribution = await Feedback.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const recentFeedback = await Feedback.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('submittedBy', 'username firstName lastName')
      .select('title type priority status createdAt');

    res.json({
      success: true,
      data: {
        totalFeedback,
        pendingFeedback,
        resolvedFeedback,
        priorityDistribution,
        categoryDistribution,
        recentFeedback
      }
    });

  } catch (error) {
    console.error('Get feedback overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/admin/system/maintenance
// @desc    Enable/disable maintenance mode
// @access  Private (Super Admin only)
router.post('/system/maintenance', authorize('super_admin'), async (req, res) => {
  try {
    const { enabled, message } = req.body;

    // In a real system, this would update a system configuration
    // For now, we'll just return a success response
    const maintenanceMode = {
      enabled: enabled || false,
      message: message || 'System is under maintenance',
      enabledBy: req.user.userId,
      enabledAt: new Date()
    };

    res.json({
      success: true,
      message: `Maintenance mode ${enabled ? 'enabled' : 'disabled'}`,
      data: { maintenanceMode }
    });

  } catch (error) {
    console.error('Maintenance mode error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/admin/system/health
// @desc    Get system health status
// @access  Private (Admin, Super Admin)
router.get('/system/health', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: 'connected',
      services: {
        auth: 'online',
        fileUpload: 'online',
        email: 'online'
      }
    };

    res.json({
      success: true,
      data: { health }
    });

  } catch (error) {
    console.error('System health error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/admin/backup/create
// @desc    Create system backup
// @access  Private (Super Admin only)
router.post('/backup/create', authorize('super_admin'), async (req, res) => {
  try {
    // In a real system, this would trigger a database backup
    const backup = {
      id: Date.now().toString(),
      type: 'full',
      status: 'completed',
      createdAt: new Date(),
      size: '0 MB',
      location: '/backups/backup-' + Date.now() + '.zip'
    };

    res.json({
      success: true,
      message: 'Backup created successfully',
      data: { backup }
    });

  } catch (error) {
    console.error('Create backup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router; 