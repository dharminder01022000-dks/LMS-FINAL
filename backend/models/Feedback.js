const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  // Feedback Information
  type: {
    type: String,
    enum: ['course_feedback', 'system_feedback', 'bug_report', 'feature_request', 'general'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  
  // Course-specific feedback
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  contentId: {
    type: String // Reference to specific content within course
  },
  
  // Rating and Assessment
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  difficulty: {
    type: String,
    enum: ['too_easy', 'appropriate', 'too_difficult']
  },
  relevance: {
    type: String,
    enum: ['not_relevant', 'somewhat_relevant', 'very_relevant']
  },
  
  // Categories
  category: {
    type: String,
    enum: [
      'content_quality',
      'technical_issues',
      'user_interface',
      'performance',
      'accessibility',
      'content_accuracy',
      'learning_experience',
      'other'
    ]
  },
  
  // Priority and Status
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'under_review', 'in_progress', 'resolved', 'closed'],
    default: 'pending'
  },
  
  // Response and Resolution
  adminResponse: {
    message: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: {
      type: Date
    }
  },
  resolution: {
    description: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: {
      type: Date
    },
    actionTaken: String
  },
  
  // Attachments
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileSize: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // User Information
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Metadata
  tags: [{
    type: String,
    trim: true
  }],
  
  // System Information
  userAgent: String,
  browser: String,
  device: String,
  screenResolution: String,
  
  // Follow-up
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: {
    type: Date
  },
  
  // Visibility
  isPublic: {
    type: Boolean,
    default: false
  },
  isAnonymous: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for response time
feedbackSchema.virtual('responseTime').get(function() {
  if (!this.adminResponse.respondedAt) return null;
  return this.adminResponse.respondedAt - this.createdAt;
});

// Virtual for resolution time
feedbackSchema.virtual('resolutionTime').get(function() {
  if (!this.resolution.resolvedAt) return null;
  return this.resolution.resolvedAt - this.createdAt;
});

// Indexes
feedbackSchema.index({ type: 1, status: 1 });
feedbackSchema.index({ courseId: 1 });
feedbackSchema.index({ submittedBy: 1 });
feedbackSchema.index({ priority: 1, status: 1 });
feedbackSchema.index({ category: 1 });
feedbackSchema.index({ createdAt: -1 });

// Static method to get feedback by status
feedbackSchema.statics.findByStatus = function(status) {
  return this.find({ status }).populate('submittedBy', 'firstName lastName email');
};

// Static method to get feedback by course
feedbackSchema.statics.findByCourse = function(courseId) {
  return this.find({ courseId, type: 'course_feedback' }).populate('submittedBy', 'firstName lastName');
};

// Static method to get high priority feedback
feedbackSchema.statics.findHighPriority = function() {
  return this.find({ priority: { $in: ['high', 'critical'] }, status: { $ne: 'resolved' } });
};

// Static method to get feedback statistics
feedbackSchema.statics.getStatistics = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

module.exports = mongoose.model('Feedback', feedbackSchema); 