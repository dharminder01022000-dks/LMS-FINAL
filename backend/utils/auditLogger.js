const mongoose = require('mongoose');

// Audit Log Schema
const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: [
      // User actions
      'USER_REGISTERED',
      'USER_LOGIN',
      'USER_LOGOUT',
      'USER_UPDATED',
      'USER_DELETED',
      'USER_STATUS_CHANGED',
      'PASSWORD_CHANGED',
      'PASSWORD_RESET',
      
      // Course actions
      'COURSE_CREATED',
      'COURSE_UPDATED',
      'COURSE_DELETED',
      'COURSE_ENROLLED',
      'COURSE_COMPLETED',
      'COURSE_ACCESSED',
      
      // Content actions
      'CONTENT_UPLOADED',
      'CONTENT_DOWNLOADED',
      'CONTENT_DELETED',
      'CONTENT_UPDATED',
      
      // System actions
      'SYSTEM_CONFIGURATION_CHANGED',
      'BACKUP_CREATED',
      'SYSTEM_MAINTENANCE',
      'SECURITY_ALERT',
      
      // Feedback actions
      'FEEDBACK_SUBMITTED',
      'FEEDBACK_RESPONDED',
      'FEEDBACK_RESOLVED'
    ]
  },
  
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  targetUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  targetResource: {
    type: String,
    enum: ['user', 'course', 'content', 'feedback', 'system']
  },
  
  targetId: {
    type: mongoose.Schema.Types.ObjectId
  },
  
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  
  ipAddress: {
    type: String
  },
  
  userAgent: {
    type: String
  },
  
  sessionId: {
    type: String
  },
  
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low'
  },
  
  status: {
    type: String,
    enum: ['success', 'failure', 'warning'],
    default: 'success'
  },
  
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ targetResource: 1, targetId: 1 });
auditLogSchema.index({ severity: 1, createdAt: -1 });
auditLogSchema.index({ ipAddress: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

// Create audit log entry
const createAuditLog = async (logData) => {
  try {
    const auditLog = new AuditLog({
      action: logData.action,
      userId: logData.userId,
      targetUserId: logData.targetUserId,
      targetResource: logData.targetResource,
      targetId: logData.targetId,
      details: logData.details,
      ipAddress: logData.ipAddress,
      userAgent: logData.userAgent,
      sessionId: logData.sessionId,
      severity: logData.severity || 'low',
      status: logData.status || 'success',
      metadata: logData.metadata
    });

    await auditLog.save();
    console.log(`Audit log created: ${logData.action} by user ${logData.userId}`);
    
    return auditLog;
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw error to avoid breaking main functionality
    return null;
  }
};

// Get audit logs with filtering
const getAuditLogs = async (filters = {}, page = 1, limit = 50) => {
  try {
    const query = {};
    
    if (filters.action) query.action = filters.action;
    if (filters.userId) query.userId = filters.userId;
    if (filters.targetResource) query.targetResource = filters.targetResource;
    if (filters.severity) query.severity = filters.severity;
    if (filters.status) query.status = filters.status;
    if (filters.ipAddress) query.ipAddress = filters.ipAddress;
    
    if (filters.dateFrom || filters.dateTo) {
      query.createdAt = {};
      if (filters.dateFrom) query.createdAt.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) query.createdAt.$lte = new Date(filters.dateTo);
    }

    const skip = (page - 1) * limit;
    
    const logs = await AuditLog.find(query)
      .populate('userId', 'username firstName lastName email')
      .populate('targetUserId', 'username firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await AuditLog.countDocuments(query);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    console.error('Error getting audit logs:', error);
    throw error;
  }
};

// Get audit statistics
const getAuditStatistics = async (filters = {}) => {
  try {
    const query = {};
    
    if (filters.dateFrom || filters.dateTo) {
      query.createdAt = {};
      if (filters.dateFrom) query.createdAt.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) query.createdAt.$lte = new Date(filters.dateTo);
    }

    const stats = await AuditLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            action: '$action',
            severity: '$severity',
            status: '$status'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.action',
          severityBreakdown: {
            $push: {
              severity: '$_id.severity',
              status: '$_id.status',
              count: '$count'
            }
          },
          totalCount: { $sum: '$count' }
        }
      }
    ]);

    return stats;
  } catch (error) {
    console.error('Error getting audit statistics:', error);
    throw error;
  }
};

// Get user activity summary
const getUserActivitySummary = async (userId, days = 30) => {
  try {
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - days);

    const activity = await AuditLog.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(userId),
          createdAt: { $gte: dateFrom }
        }
      },
      {
        $group: {
          _id: {
            action: '$action',
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          actions: {
            $push: {
              action: '$_id.action',
              count: '$count'
            }
          },
          totalActions: { $sum: '$count' }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    return activity;
  } catch (error) {
    console.error('Error getting user activity summary:', error);
    throw error;
  }
};

// Clean old audit logs (retention policy)
const cleanOldAuditLogs = async (daysToKeep = 365) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await AuditLog.deleteMany({
      createdAt: { $lt: cutoffDate },
      severity: { $ne: 'critical' } // Keep critical logs longer
    });

    console.log(`Cleaned ${result.deletedCount} old audit logs`);
    return result.deletedCount;
  } catch (error) {
    console.error('Error cleaning old audit logs:', error);
    throw error;
  }
};

// Export functions
module.exports = {
  createAuditLog,
  getAuditLogs,
  getAuditStatistics,
  getUserActivitySummary,
  cleanOldAuditLogs,
  AuditLog
}; 