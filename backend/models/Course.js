const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  // Basic Information
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  shortDescription: {
    type: String,
    maxlength: 200
  },
  
  // Content Information
  content: [{
    type: {
      type: String,
      enum: ['document', 'presentation', 'video', 'quiz', 'assignment'],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: String,
    fileUrl: String,
    fileSize: Number,
    duration: Number, // in minutes
    order: {
      type: Number,
      default: 0
    },
    isRequired: {
      type: Boolean,
      default: true
    },
    allowDownload: {
      type: Boolean,
      default: false
    }
  }],
  
  // Categorization
  category: {
    type: String,
    required: true,
    enum: [
      'basic_training',
      'specialized_training',
      'leadership_training',
      'technical_training',
      'safety_training',
      'operational_training',
      'administrative_training'
    ]
  },
  subcategory: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // Course Details
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'beginner'
  },
  estimatedDuration: {
    type: Number, // in minutes
    required: true
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  
  // Access Control
  targetRoles: [{
    type: String,
    enum: ['super_admin', 'admin', 'training_unit_admin', 'general_user']
  }],
  targetDepartments: [{
    type: String
  }],
  targetRanks: [{
    type: String
  }],
  
  // Course Status
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'under_review'],
    default: 'draft'
  },
  isMandatory: {
    type: Boolean,
    default: false
  },
  isCertificationRequired: {
    type: Boolean,
    default: false
  },
  
  // Assessment
  passingScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 70
  },
  maxAttempts: {
    type: Number,
    default: 3
  },
  quizQuestions: [{
    question: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['multiple_choice', 'true_false', 'short_answer'],
      default: 'multiple_choice'
    },
    options: [String],
    correctAnswer: String,
    explanation: String,
    points: {
      type: Number,
      default: 1
    }
  }],
  
  // Completion Requirements
  completionCriteria: {
    type: String,
    enum: ['all_content', 'quiz_passing', 'assignment_submission', 'time_spent'],
    default: 'all_content'
  },
  minimumTimeSpent: {
    type: Number, // in minutes
    default: 0
  },
  
  // Metadata
  version: {
    type: String,
    default: '1.0.0'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  
  // Statistics
  statistics: {
    totalEnrollments: {
      type: Number,
      default: 0
    },
    totalCompletions: {
      type: Number,
      default: 0
    },
    averageScore: {
      type: Number,
      default: 0
    },
    averageTimeSpent: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalRatings: {
      type: Number,
      default: 0
    }
  },
  
  // Audit Fields
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for completion rate
courseSchema.virtual('completionRate').get(function() {
  if (this.statistics.totalEnrollments === 0) return 0;
  return (this.statistics.totalCompletions / this.statistics.totalEnrollments) * 100;
});

// Virtual for average rating
courseSchema.virtual('averageRating').get(function() {
  if (this.statistics.totalRatings === 0) return 0;
  return this.statistics.rating;
});

// Indexes
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ category: 1, status: 1 });
courseSchema.index({ targetRoles: 1 });
courseSchema.index({ targetDepartments: 1 });
courseSchema.index({ status: 1, isMandatory: 1 });
courseSchema.index({ createdBy: 1 });

// Pre-save middleware to update lastUpdated
courseSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Static method to get published courses
courseSchema.statics.findPublished = function() {
  return this.find({ status: 'published' });
};

// Static method to get courses by category
courseSchema.statics.findByCategory = function(category) {
  return this.find({ category, status: 'published' });
};

// Static method to get mandatory courses
courseSchema.statics.findMandatory = function() {
  return this.find({ isMandatory: true, status: 'published' });
};

// Static method to search courses
courseSchema.statics.search = function(query) {
  return this.find({
    $text: { $search: query },
    status: 'published'
  }).sort({ score: { $meta: 'textScore' } });
};

module.exports = mongoose.model('Course', courseSchema); 