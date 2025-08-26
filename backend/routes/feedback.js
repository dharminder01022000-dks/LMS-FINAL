const express = require('express');
const { body, validationResult } = require('express-validator');
const Feedback = require('../models/Feedback');
const { protect, checkPermission } = require('../middleware/auth');
const { createAuditLog } = require('../utils/auditLogger');

const router = express.Router();

// @route   POST /api/feedback
// @desc    Submit feedback
// @access  Private
router.post('/', [
  protect,
  body('type').isIn(['course_feedback', 'system_feedback', 'bug_report', 'feature_request', 'general'])
    .withMessage('Valid feedback type is required'),
  body('title').trim().isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('category').optional().isIn([
    'content_quality', 'technical_issues', 'user_interface', 'performance',
    'accessibility', 'content_accuracy', 'learning_experience', 'other'
  ]),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('difficulty').optional().isIn(['too_easy', 'appropriate', 'too_difficult']),
  body('relevance').optional().isIn(['not_relevant', 'somewhat_relevant', 'very_relevant']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  body('courseId').optional().isMongoId()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      type,
      title,
      description,
      category,
      rating,
      difficulty,
      relevance,
      priority,
      courseId,
      contentId,
      tags
    } = req.body;

    const feedback = new Feedback({
      type,
      title,
      description,
      category: category || 'other',
      rating,
      difficulty,
      relevance,
      priority: priority || 'medium',
      courseId,
      contentId,
      tags: tags || [],
      submittedBy: req.user.userId,
      userAgent: req.get('User-Agent'),
      browser: req.get('User-Agent')?.includes('Chrome') ? 'Chrome' : 
               req.get('User-Agent')?.includes('Firefox') ? 'Firefox' : 
               req.get('User-Agent')?.includes('Safari') ? 'Safari' : 'Other'
    });

    await feedback.save();

    // Create audit log
    await createAuditLog({
      action: 'FEEDBACK_SUBMITTED',
      userId: req.user.userId,
      targetResource: 'feedback',
      targetId: feedback._id,
      details: {
        type,
        title,
        category,
        priority
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { feedback }
    });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/feedback
// @desc    Get feedback (with filtering and pagination)
// @access  Private (Admin, Super Admin)
router.get('/', protect, checkPermission('feedback_management'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build query filters
    const query = {};
    if (req.query.type) query.type = req.query.type;
    if (req.query.status) query.status = req.query.status;
    if (req.query.priority) query.priority = req.query.priority;
    if (req.query.category) query.category = req.query.category;
    if (req.query.courseId) query.courseId = req.query.courseId;

    const feedback = await Feedback.find(query)
      .populate('submittedBy', 'username firstName lastName email')
      .populate('courseId', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Feedback.countDocuments(query);

    res.json({
      success: true,
      data: {
        feedback,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/feedback/:id
// @desc    Get feedback by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('submittedBy', 'username firstName lastName email')
      .populate('courseId', 'title')
      .populate('adminResponse.respondedBy', 'username firstName lastName');

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    // Check if user can view this feedback
    if (req.user.role !== 'super_admin' && 
        req.user.role !== 'admin' && 
        feedback.submittedBy._id.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { feedback }
    });

  } catch (error) {
    console.error('Get feedback by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/feedback/:id/respond
// @desc    Respond to feedback (Admin only)
// @access  Private (Admin, Super Admin)
router.put('/:id/respond', [
  protect,
  checkPermission('feedback_management'),
  body('message').trim().isLength({ min: 5, max: 1000 })
    .withMessage('Response message must be between 5 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    feedback.adminResponse = {
      message: req.body.message,
      respondedBy: req.user.userId,
      respondedAt: new Date()
    };

    feedback.status = 'under_review';
    await feedback.save();

    // Create audit log
    await createAuditLog({
      action: 'FEEDBACK_RESPONDED',
      userId: req.user.userId,
      targetUserId: feedback.submittedBy,
      targetResource: 'feedback',
      targetId: feedback._id,
      details: {
        feedbackTitle: feedback.title,
        response: req.body.message
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Response added successfully',
      data: { feedback }
    });

  } catch (error) {
    console.error('Respond to feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/feedback/:id/status
// @desc    Update feedback status
// @access  Private (Admin, Super Admin)
router.put('/:id/status', [
  protect,
  checkPermission('feedback_management'),
  body('status').isIn(['pending', 'under_review', 'in_progress', 'resolved', 'closed'])
    .withMessage('Valid status is required'),
  body('actionTaken').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    const oldStatus = feedback.status;
    feedback.status = req.body.status;

    if (req.body.status === 'resolved' && req.body.actionTaken) {
      feedback.resolution = {
        description: req.body.actionTaken,
        resolvedBy: req.user.userId,
        resolvedAt: new Date(),
        actionTaken: req.body.actionTaken
      };
    }

    await feedback.save();

    // Create audit log
    await createAuditLog({
      action: 'FEEDBACK_STATUS_CHANGED',
      userId: req.user.userId,
      targetUserId: feedback.submittedBy,
      targetResource: 'feedback',
      targetId: feedback._id,
      details: {
        feedbackTitle: feedback.title,
        oldStatus,
        newStatus: req.body.status,
        actionTaken: req.body.actionTaken
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Feedback status updated successfully',
      data: { feedback }
    });

  } catch (error) {
    console.error('Update feedback status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/feedback/my-feedback
// @desc    Get user's own feedback
// @access  Private
router.get('/my-feedback', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const feedback = await Feedback.find({ submittedBy: req.user.userId })
      .populate('courseId', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Feedback.countDocuments({ submittedBy: req.user.userId });

    res.json({
      success: true,
      data: {
        feedback,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get my feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/feedback/statistics
// @desc    Get feedback statistics
// @access  Private (Admin, Super Admin)
router.get('/statistics', protect, checkPermission('feedback_management'), async (req, res) => {
  try {
    const stats = await Feedback.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Feedback.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const typeStats = await Feedback.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const categoryStats = await Feedback.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalFeedback = await Feedback.countDocuments();
    const pendingFeedback = await Feedback.countDocuments({ status: 'pending' });
    const resolvedFeedback = await Feedback.countDocuments({ status: 'resolved' });

    res.json({
      success: true,
      data: {
        totalFeedback,
        pendingFeedback,
        resolvedFeedback,
        statusDistribution: stats,
        priorityDistribution: priorityStats,
        typeDistribution: typeStats,
        categoryDistribution: categoryStats
      }
    });

  } catch (error) {
    console.error('Get feedback statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router; 