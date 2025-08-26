const User = require('../models/User');
const Course = require('../models/Course');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Course.deleteMany({});

    // Create Super Admin
    const superAdmin = new User({
      username: 'admiral.singh',
      email: 'admiral.singh@indiannavy.gov.in',
      password: 'password123',
      firstName: 'Admiral',
      lastName: 'Singh',
      role: 'super_admin',
      rank: 'Admiral',
      department: 'Naval Headquarters',
      serviceNumber: 'NH001',
      status: 'active',
      permissions: [
        'user_management',
        'content_management',
        'training_management',
        'feedback_management',
        'system_configuration',
        'audit_logs',
        'reports_analytics',
        'onboarding_offboarding'
      ],
      onboardingDate: new Date()
    });
    await superAdmin.save();

    // Create Admin
    const admin = new User({
      username: 'captain.kumar',
      email: 'captain.kumar@indiannavy.gov.in',
      password: 'password123',
      firstName: 'Captain',
      lastName: 'Kumar',
      role: 'admin',
      rank: 'Captain',
      department: 'Western Naval Command',
      serviceNumber: 'WNC001',
      status: 'active',
      permissions: [
        'user_management',
        'content_management',
        'training_management',
        'feedback_management',
        'reports_analytics'
      ],
      onboardingDate: new Date()
    });
    await admin.save();

    // Create Training Unit Admin
    const trainingAdmin = new User({
      username: 'commander.sharma',
      email: 'commander.sharma@indiannavy.gov.in',
      password: 'password123',
      firstName: 'Commander',
      lastName: 'Sharma',
      role: 'training_unit_admin',
      rank: 'Commander',
      department: 'Training Command',
      serviceNumber: 'TC001',
      status: 'active',
      permissions: [
        'training_management',
        'feedback_management',
        'onboarding_offboarding'
      ],
      onboardingDate: new Date()
    });
    await trainingAdmin.save();

    // Create General Users
    const sailor1 = new User({
      username: 'sailor.verma',
      email: 'sailor.verma@indiannavy.gov.in',
      password: 'password123',
      firstName: 'Sailor',
      lastName: 'Verma',
      role: 'general_user',
      rank: 'Leading Seaman',
      department: 'Eastern Naval Command',
      serviceNumber: 'ENC001',
      status: 'active',
      permissions: [],
      onboardingDate: new Date()
    });
    await sailor1.save();

    const sailor2 = new User({
      username: 'sailor.patel',
      email: 'sailor.patel@indiannavy.gov.in',
      password: 'password123',
      firstName: 'Sailor',
      lastName: 'Patel',
      role: 'general_user',
      rank: 'Able Seaman',
      department: 'Southern Naval Command',
      serviceNumber: 'SNC001',
      status: 'active',
      permissions: [],
      onboardingDate: new Date()
    });
    await sailor2.save();

    // Create Sample Courses
    const basicTraining = new Course({
      title: 'Basic Naval Training',
      description: 'Comprehensive introduction to naval operations, safety protocols, and basic procedures for new recruits.',
      shortDescription: 'Essential training for naval personnel',
      category: 'basic_training',
      subcategory: 'recruit_training',
      difficulty: 'beginner',
      estimatedDuration: 120, // 2 hours
      targetRoles: ['general_user'],
      targetDepartments: ['Eastern Naval Command', 'Western Naval Command', 'Southern Naval Command'],
      status: 'published',
      isMandatory: true,
      passingScore: 70,
      maxAttempts: 3,
      content: [
        {
          type: 'document',
          title: 'Naval Safety Guidelines',
          description: 'Comprehensive safety protocols and guidelines',
          order: 1,
          isRequired: true,
          allowDownload: true
        },
        {
          type: 'video',
          title: 'Basic Naval Operations',
          description: 'Video tutorial on fundamental naval operations',
          duration: 45,
          order: 2,
          isRequired: true,
          allowDownload: false
        },
        {
          type: 'quiz',
          title: 'Safety Assessment',
          description: 'Quiz to test understanding of safety protocols',
          order: 3,
          isRequired: true,
          allowDownload: false
        }
      ],
      quizQuestions: [
        {
          question: 'What is the primary responsibility of naval personnel?',
          type: 'multiple_choice',
          options: ['Navigation', 'Safety', 'Communication', 'All of the above'],
          correctAnswer: 'All of the above',
          explanation: 'Naval personnel must prioritize safety while maintaining effective navigation and communication.',
          points: 1
        },
        {
          question: 'In case of emergency, the first action should be:',
          type: 'multiple_choice',
          options: ['Panic', 'Follow emergency protocols', 'Ignore the situation', 'Wait for orders'],
          correctAnswer: 'Follow emergency protocols',
          explanation: 'Always follow established emergency protocols to ensure safety.',
          points: 1
        }
      ],
      completionCriteria: 'all_content',
      createdBy: trainingAdmin._id
    });
    await basicTraining.save();

    const leadershipTraining = new Course({
      title: 'Leadership and Command',
      description: 'Advanced leadership training for officers and senior personnel covering command principles, decision-making, and team management.',
      shortDescription: 'Leadership development for naval officers',
      category: 'leadership_training',
      subcategory: 'officer_training',
      difficulty: 'advanced',
      estimatedDuration: 180, // 3 hours
      targetRoles: ['admin', 'training_unit_admin'],
      targetDepartments: ['Naval Headquarters', 'Training Command'],
      status: 'published',
      isMandatory: false,
      passingScore: 80,
      maxAttempts: 2,
      content: [
        {
          type: 'presentation',
          title: 'Leadership Principles',
          description: 'Core principles of effective naval leadership',
          order: 1,
          isRequired: true,
          allowDownload: true
        },
        {
          type: 'video',
          title: 'Command Decision Making',
          description: 'Case studies in naval command decision making',
          duration: 60,
          order: 2,
          isRequired: true,
          allowDownload: false
        },
        {
          type: 'assignment',
          title: 'Leadership Assessment',
          description: 'Practical leadership scenario assessment',
          order: 3,
          isRequired: true,
          allowDownload: false
        }
      ],
      completionCriteria: 'assignment_submission',
      createdBy: trainingAdmin._id
    });
    await leadershipTraining.save();

    const technicalTraining = new Course({
      title: 'Technical Systems Operation',
      description: 'Specialized training on naval technical systems, equipment maintenance, and operational procedures.',
      shortDescription: 'Technical systems and equipment training',
      category: 'technical_training',
      subcategory: 'systems_operation',
      difficulty: 'intermediate',
      estimatedDuration: 150, // 2.5 hours
      targetRoles: ['general_user'],
      targetDepartments: ['Eastern Naval Command', 'Western Naval Command'],
      status: 'published',
      isMandatory: false,
      passingScore: 75,
      maxAttempts: 3,
      content: [
        {
          type: 'document',
          title: 'Technical Manual',
          description: 'Comprehensive technical systems manual',
          order: 1,
          isRequired: true,
          allowDownload: true
        },
        {
          type: 'video',
          title: 'Equipment Operation',
          description: 'Hands-on equipment operation tutorial',
          duration: 90,
          order: 2,
          isRequired: true,
          allowDownload: false
        }
      ],
      completionCriteria: 'all_content',
      createdBy: trainingAdmin._id
    });
    await technicalTraining.save();

    console.log('✅ Database seeding completed successfully!');
    console.log('📊 Created:');
    console.log(`   - ${await User.countDocuments()} users`);
    console.log(`   - ${await Course.countDocuments()} courses`);
    console.log('\n🔑 Demo Credentials:');
    console.log('   Super Admin: admiral.singh@indiannavy.gov.in / password123');
    console.log('   Admin: captain.kumar@indiannavy.gov.in / password123');
    console.log('   Training Admin: commander.sharma@indiannavy.gov.in / password123');
    console.log('   General User: sailor.verma@indiannavy.gov.in / password123');

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
};

module.exports = { seedData }; 