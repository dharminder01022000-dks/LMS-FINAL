const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, canAccessCourse } = require('../middleware/auth');
const { createAuditLog } = require('../utils/auditLogger');
const { sendCourseEnrollmentEmail, sendCourseCompletionEmail } = require('../utils/emailService');

const router = express.Router();

// @route   GET /api/training/courses
// @desc    Get available courses for user
// @access  Private
router.get('/courses', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query filters
    const query = { status: 'published' };
    
    if (req.query.category) query.category = req.query.category;
    if (req.query.difficulty) query.difficulty = req.query.difficulty;
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Filter by user role and department
    if (user.role !== 'super_admin' && user.role !== 'admin') {
      query.$or = [
        { targetRoles: { $in: [user.role] } },
        { targetRoles: { $size: 0 } } // Courses available to all roles
      ];
      
      if (user.department) {
        query.$or.push({ targetDepartments: { $in: [user.department] } });
      }
    }

    const courses = await Course.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Course.countDocuments(query);

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/training/courses/:id
// @desc    Get course details
// @access  Private
router.get('/courses/:id', protect, canAccessCourse, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.json({
      success: true,
      data: { course }
    });

  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/training/enroll
// @desc    Enroll user in a course
// @access  Private
router.post('/enroll', [
  protect,
  body('courseId').isMongoId().withMessage('Valid course ID is required')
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

    const { courseId } = req.body;
    const userId = req.user.userId;

    // Check if course exists and is published
    const course = await Course.findById(courseId);
    if (!course || course.status !== 'published') {
      return res.status(404).json({
        success: false,
        message: 'Course not found or not available'
      });
    }

    // Check if user is already enrolled
    const user = await User.findById(userId);
    const isAlreadyEnrolled = user.trainingProgress.currentCourses.some(
      enrollment => enrollment.courseId.toString() === courseId
    );

    if (isAlreadyEnrolled) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }

    // Check if user has completed prerequisites
    if (course.prerequisites && course.prerequisites.length > 0) {
      const completedCourseIds = user.trainingProgress.completedCourses.map(
        completion => completion.courseId.toString()
      );
      
      const missingPrerequisites = course.prerequisites.filter(
        prereq => !completedCourseIds.includes(prereq.toString())
      );

      if (missingPrerequisites.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Prerequisites not completed',
          data: { missingPrerequisites }
        });
      }
    }

    // Enroll user in course
    user.trainingProgress.currentCourses.push({
      courseId: courseId,
      startedAt: new Date(),
      progress: 0
    });

    await user.save();

    // Update course statistics
    course.statistics.totalEnrollments += 1;
    await course.save();

    // Send enrollment email
    try {
      await sendCourseEnrollmentEmail(user.email, user.firstName, course.title);
    } catch (emailError) {
      console.error('Failed to send enrollment email:', emailError);
    }

    // Create audit log
    await createAuditLog({
      action: 'COURSE_ENROLLED',
      userId: userId,
      targetResource: 'course',
      targetId: courseId,
      details: {
        courseTitle: course.title,
        courseId: courseId
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Successfully enrolled in course',
      data: { course: { id: course._id, title: course.title } }
    });

  } catch (error) {
    console.error('Course enrollment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/training/progress
// @desc    Get user's training progress
// @access  Private
router.get('/progress', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate('trainingProgress.currentCourses.courseId')
      .populate('trainingProgress.completedCourses.courseId');

    const progress = {
      currentCourses: user.trainingProgress.currentCourses,
      completedCourses: user.trainingProgress.completedCourses,
      totalCompleted: user.trainingProgress.completedCourses.length,
      totalEnrolled: user.trainingProgress.currentCourses.length + user.trainingProgress.completedCourses.length,
      averageScore: 0
    };

    // Calculate average score
    if (progress.completedCourses.length > 0) {
      const totalScore = progress.completedCourses.reduce((sum, course) => sum + (course.score || 0), 0);
      progress.averageScore = Math.round(totalScore / progress.completedCourses.length);
    }

    res.json({
      success: true,
      data: { progress }
    });

  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/training/progress/update
// @desc    Update course progress
// @access  Private
router.post('/progress/update', [
  protect,
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('progress').isInt({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100')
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

    const { courseId, progress } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    const courseIndex = user.trainingProgress.currentCourses.findIndex(
      enrollment => enrollment.courseId.toString() === courseId
    );

    if (courseIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Course enrollment not found'
      });
    }

    // Update progress
    user.trainingProgress.currentCourses[courseIndex].progress = progress;
    await user.save();

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: { progress }
    });

  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/training/complete
// @desc    Mark course as completed
// @access  Private
router.post('/complete', [
  protect,
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('score').optional().isInt({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100')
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

    const { courseId, score } = req.body;
    const userId = req.user.userId;

    // Get course details
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const user = await User.findById(userId);
    
    // Check if user is enrolled
    const enrollmentIndex = user.trainingProgress.currentCourses.findIndex(
      enrollment => enrollment.courseId.toString() === courseId
    );

    if (enrollmentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Course enrollment not found'
      });
    }

    // Check if already completed
    const isAlreadyCompleted = user.trainingProgress.completedCourses.some(
      completion => completion.courseId.toString() === courseId
    );

    if (isAlreadyCompleted) {
      return res.status(400).json({
        success: false,
        message: 'Course already completed'
      });
    }

    // Move from current to completed
    const enrollment = user.trainingProgress.currentCourses[enrollmentIndex];
    user.trainingProgress.currentCourses.splice(enrollmentIndex, 1);
    
    user.trainingProgress.completedCourses.push({
      courseId: courseId,
      completedAt: new Date(),
      score: score || 0
    });

    await user.save();

    // Update course statistics
    course.statistics.totalCompletions += 1;
    if (score) {
      const totalScore = course.statistics.averageScore * (course.statistics.totalCompletions - 1) + score;
      course.statistics.averageScore = Math.round(totalScore / course.statistics.totalCompletions);
    }
    await course.save();

    // Send completion email
    try {
      await sendCourseCompletionEmail(user.email, user.firstName, course.title, score || 0);
    } catch (emailError) {
      console.error('Failed to send completion email:', emailError);
    }

    // Create audit log
    await createAuditLog({
      action: 'COURSE_COMPLETED',
      userId: userId,
      targetResource: 'course',
      targetId: courseId,
      details: {
        courseTitle: course.title,
        score: score || 0
      },
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      success: true,
      message: 'Course completed successfully',
      data: { 
        course: { id: course._id, title: course.title },
        score: score || 0
      }
    });

  } catch (error) {
    console.error('Course completion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/training/certificates
// @desc    Get user's certificates
// @access  Private
router.get('/certificates', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate('trainingProgress.completedCourses.courseId');

    const certificates = user.trainingProgress.completedCourses.map(completion => ({
      courseId: completion.courseId._id,
      courseTitle: completion.courseId.title,
      completedAt: completion.completedAt,
      score: completion.score,
      certificateId: `${completion.courseId._id}-${completion.completedAt.getTime()}`
    }));

    res.json({
      success: true,
      data: { certificates }
    });

  } catch (error) {
    console.error('Get certificates error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router; 