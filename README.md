# Indian Navy Training Platform

A comprehensive full-stack training management system for Indian Navy personnel with role-based access control, content management, and advanced security features.

## 🏗️ **Architecture Overview**

### **Frontend (React + TypeScript)**
- Modern React 18 with TypeScript
- Role-based dashboard interfaces
- Responsive design with Indian Navy theme
- Real-time notifications and progress tracking

### **Backend (Node.js + Express + MongoDB)**
- RESTful API with Express.js
- MongoDB database with Mongoose ODM
- JWT authentication and authorization
- Comprehensive audit logging
- File upload and management
- Email notifications

## 🎯 **Key Features**

### **🔐 User Roles & Management**
- **Super Admin**: Full system control, user management, system configuration
- **Admin**: User management, content management, training oversight
- **Training Unit Admin**: Trainee registration, onboarding/offboarding
- **General User**: Personal profile, course access, feedback submission

### **📚 Content Management**
- Upload multiple content types (documents, presentations, videos)
- Categorize and tag content for easy search
- Version control and content updates
- Offline download capabilities

### **🎓 Training Management**
- Course creation and management
- Progress tracking and assessments
- Certification and completion tracking
- Prerequisites and dependencies

### **🔄 Onboarding & Offboarding**
- Automated account creation workflows
- Email notifications for credentials
- Account deactivation processes
- Data integrity maintenance

### **📊 Analytics & Reporting**
- User activity tracking
- Course completion statistics
- Performance analytics
- Audit trail management

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd indian-navy-training-platform
```

### **2. Backend Setup**
```bash
cd backend
npm install
cp env.example .env
# Edit .env with your configuration
npm run dev
```

### **3. Frontend Setup**
```bash
cd frontend
npm install
npm start
```

### **4. Database Setup**
```bash
# Start MongoDB (if not running)
mongod

# The application will automatically create collections
```

## 📁 **Project Structure**

```
indian-navy-training-platform/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── context/         # React context providers
│   │   ├── pages/           # Page components
│   │   ├── utils/           # Utility functions
│   │   └── styles/          # CSS and styling
│   └── public/              # Static assets
├── backend/                  # Node.js backend API
│   ├── models/              # MongoDB schemas
│   ├── routes/              # API routes
│   ├── middleware/          # Express middleware
│   ├── utils/               # Utility functions
│   ├── uploads/             # File uploads
│   └── server.js            # Main server file
└── docs/                    # Documentation
```

## 🔧 **Backend API Endpoints**

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset
- `GET /api/auth/me` - Get current user profile

### **User Management**
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `POST /api/users/:id/status` - Change user status

### **Course Management**
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course (admin only)
- `GET /api/courses/:id` - Get course by ID
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### **Content Management**
- `POST /api/content/upload` - Upload content
- `GET /api/content/:id` - Get content
- `DELETE /api/content/:id` - Delete content

### **Training Management**
- `POST /api/training/enroll` - Enroll in course
- `GET /api/training/progress` - Get training progress
- `POST /api/training/complete` - Mark course complete

### **Feedback System**
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback` - Get feedback (admin only)
- `PUT /api/feedback/:id` - Update feedback status

## 🔐 **Security Features**

### **Authentication & Authorization**
- JWT-based authentication
- Role-based access control (RBAC)
- Permission-based authorization
- Password hashing with bcrypt
- Account lockout protection

### **Data Protection**
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Rate limiting

### **Audit & Compliance**
- Comprehensive audit logging
- User activity tracking
- Security event monitoring
- Data retention policies

## 📊 **Database Schema**

### **Users Collection**
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  firstName: String,
  lastName: String,
  role: ['super_admin', 'admin', 'training_unit_admin', 'general_user'],
  permissions: [String],
  status: ['active', 'inactive', 'suspended', 'pending_approval'],
  trainingProgress: {
    completedCourses: [Course],
    currentCourses: [Course]
  },
  // ... additional fields
}
```

### **Courses Collection**
```javascript
{
  title: String,
  description: String,
  content: [Content],
  category: String,
  difficulty: String,
  targetRoles: [String],
  targetDepartments: [String],
  status: ['draft', 'published', 'archived'],
  statistics: {
    totalEnrollments: Number,
    totalCompletions: Number,
    averageScore: Number
  }
  // ... additional fields
}
```

## 🎨 **Frontend Features**

### **Dashboard Interfaces**
- **Super Admin Dashboard**: System overview, user management, analytics
- **Admin Dashboard**: User management, content oversight, reports
- **Training Unit Admin Dashboard**: Trainee management, onboarding tools
- **General User Dashboard**: Course access, progress tracking, profile

### **Responsive Design**
- Mobile-first approach
- Cross-browser compatibility
- Accessibility compliance
- Indian Navy branding

## 🚀 **Deployment**

### **Development**
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm start
```

### **Production**
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
# Serve build folder with nginx or similar
```

### **Docker Deployment**
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 📈 **Monitoring & Analytics**

### **System Monitoring**
- Real-time system health checks
- Performance metrics
- Error tracking and alerting
- User activity analytics

### **Training Analytics**
- Course completion rates
- User engagement metrics
- Performance trends
- Learning effectiveness analysis

## 🔧 **Configuration**

### **Environment Variables**
Copy `backend/env.example` to `backend/.env` and configure:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/indian-navy-training

# JWT
JWT_SECRET=your-secret-key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# File Uploads
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

## 🧪 **Testing**

### **Backend Tests**
```bash
cd backend
npm test
```

### **Frontend Tests**
```bash
cd frontend
npm test
```

## 📚 **API Documentation**

Full API documentation is available at `/api/docs` when running in development mode.

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 **License**

This project is for Indian Navy use only. Please ensure compliance with security policies.

## 🆘 **Support**

For technical support or questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Note**: This is a comprehensive training platform designed specifically for Indian Navy requirements. Ensure all security protocols are followed during deployment and usage. 