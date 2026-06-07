# Smart Attendance AI - Setup & Installation Guide

A production-ready, intelligent attendance management system using face recognition technology built with Next.js, MongoDB, and AI-powered facial authentication.

## Project Overview

Smart Attendance AI is a comprehensive solution for automated attendance tracking using face recognition. It provides role-based dashboards for admins, teachers, and students with real-time attendance marking and detailed reporting capabilities.

### Key Features

- **Face Recognition Attendance**: Automated attendance marking using facial recognition
- **Role-Based Access Control**: Separate dashboards for Admin, Teacher, and Student roles
- **Real-time Attendance Tracking**: Live attendance session management
- **Comprehensive Reporting**: Attendance statistics and CSV export functionality
- **Student Management**: Admin interface for managing students and teachers
- **Course Management**: Create and organize courses with instructor assignment
- **Attendance History**: Detailed records of attendance sessions with statistics

## Technology Stack

### Frontend
- **Next.js 14+**: React framework with App Router
- **React 18+**: UI component library
- **TailwindCSS v4**: Utility-first CSS framework
- **React Hot Toast**: Toast notifications
- **Recharts**: Data visualization (for future enhancements)

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web server (via Next.js API routes)
- **MongoDB**: NoSQL database
- **Mongoose**: ODM for MongoDB
- **JWT**: Authentication and authorization

### AI/ML
- **face-api.js**: Face detection and recognition
- **Webcam Integration**: Real-time camera access for capture

## Installation & Setup

### Prerequisites

1. **Node.js** (v18+) and **pnpm** installed
2. **MongoDB** instance (local or cloud-based like MongoDB Atlas)
3. **Git** for version control

### Step 1: Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-attendance

# JWT Secrets (generate with: openssl rand -base64 32)
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000

# Optional: Cloudinary Configuration (for image hosting)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Step 2: Install Dependencies

```bash
pnpm install
```

### Step 3: Run Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

### Step 4: Access the Application

1. Go to `http://localhost:3000/auth/login`
2. The system is ready for registration and login

## Project Structure

```
/vercel/share/v0-project/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── students/          # Student management
│   │   ├── teachers/          # Teacher management
│   │   ├── courses/           # Course management
│   │   ├── attendance/        # Attendance tracking
│   │   └── reports/           # Report generation
│   ├── auth/                  # Authentication pages
│   ├── dashboard/             # Dashboard pages
│   │   ├── students/
│   │   ├── teachers/
│   │   ├── courses/
│   │   ├── attendance/
│   │   └── reports/
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Home page (redirect)
│   └── globals.css            # Global styles
├── components/
│   ├── admin/                 # Admin dashboard components
│   ├── teacher/               # Teacher components (incl. face recognition)
│   ├── student/               # Student dashboard components
│   └── common/                # Shared components (sidebar, header)
├── lib/
│   ├── db/                    # Database connection & models
│   ├── auth/                  # Authentication utilities
│   │   ├── jwt.ts
│   │   ├── password.ts
│   │   ├── middleware.ts
│   │   └── context.tsx
│   ├── utils/
│   │   ├── validation.ts      # Input validation schemas
│   │   └── faceRecognition.ts # Face recognition utilities
│   └── types/                 # TypeScript type definitions
├── middleware.ts              # Request middleware
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (redirects to student/teacher endpoints)
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh JWT token

### Students
- `GET /api/students` - List all students (Admin only)
- `POST /api/students` - Create new student (Admin only)

### Teachers
- `GET /api/teachers` - List all teachers (Admin only)
- `POST /api/teachers` - Create new teacher (Admin only)

### Courses
- `GET /api/courses` - List all courses
- `POST /api/courses` - Create new course (Admin only)

### Attendance
- `GET /api/attendance` - List attendance sessions
- `POST /api/attendance` - Create new session (Teacher only)
- `POST /api/attendance/mark` - Mark student attendance (Teacher only)

### Reports
- `GET /api/reports?courseId=xxx` - Get attendance report (JSON format)
- `GET /api/reports?courseId=xxx&format=csv` - Download CSV report

## User Roles & Permissions

### Admin
- Full access to student management
- Full access to teacher management
- Full access to course creation and management
- View all attendance sessions and reports
- System status overview

### Teacher
- View assigned courses
- Create attendance sessions
- Mark attendance using face recognition
- View attendance statistics
- Download attendance reports

### Student
- View enrolled courses
- View personal attendance records
- Access attendance history
- View personal attendance percentage
- Download personal reports

## Database Schema

### User
```typescript
{
  _id: ObjectId
  name: string
  email: string (unique)
  password: string (hashed)
  role: 'admin' | 'teacher' | 'student'
  createdAt: Date
  updatedAt: Date
}
```

### Student
```typescript
{
  _id: ObjectId
  userId: ObjectId (ref: User)
  registrationNumber: string
  department: string
  courses: ObjectId[] (ref: Course)
  faceEmbedding: number[]
  createdAt: Date
}
```

### Teacher
```typescript
{
  _id: ObjectId
  userId: ObjectId (ref: User)
  department: string
  qualifications: string[]
  courses: ObjectId[] (ref: Course)
  createdAt: Date
}
```

### Course
```typescript
{
  _id: ObjectId
  code: string (unique)
  title: string
  description: string
  instructor: ObjectId (ref: Teacher)
  students: ObjectId[] (ref: Student)
  sessions: ObjectId[] (ref: AttendanceSession)
  createdAt: Date
}
```

### AttendanceSession
```typescript
{
  _id: ObjectId
  course: ObjectId (ref: Course)
  instructor: ObjectId (ref: Teacher)
  sessionName: string
  date: Date
  startTime: Date
  endTime: Date
  status: 'in_progress' | 'completed'
  attendanceRecords: [
    {
      student: ObjectId (ref: Student)
      isPresent: boolean
      markedAt: Date
      faceConfidence: number
    }
  ]
  faceEmbeddings: [
    {
      student: ObjectId (ref: Student)
      embedding: number[]
    }
  ]
}
```

## Authentication Flow

1. **Registration**: User registers as student/teacher via `/auth/register`
2. **Login**: User logs in via `/auth/login`
3. **JWT Token**: Server issues JWT access token (15 min expiry) and refresh token (7 days)
4. **Token Storage**: Tokens stored in HTTP-only cookies
5. **Token Refresh**: Refresh token rotates on each use
6. **Middleware**: All protected routes verified via middleware

## Face Recognition Integration

The system includes face recognition capabilities for automated attendance:

### Features
- Real-time face detection via webcam
- Face embedding extraction
- Face matching against stored embeddings
- Confidence threshold-based matching (>60%)

### How It Works
1. Teacher starts attendance session
2. Students appear in front of camera one by one
3. System captures face, extracts embedding
4. Compares against database of stored embeddings
5. Marks attendance if confidence > 60%

### Future Enhancements
- Integration with InsightFace for improved accuracy
- Support for masked face detection
- Live feed processing
- Mobile app integration

## Deployment

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

```bash
git push origin main
```

### Environment Variables for Production
- Set `MONGODB_URI` to production MongoDB instance
- Generate secure `JWT_SECRET` and `JWT_REFRESH_SECRET`
- Update `NEXT_PUBLIC_API_URL` to production domain

## Security Best Practices

- Passwords are hashed using bcryptjs
- JWT tokens have short expiry times
- Refresh tokens rotate on each use
- HTTP-only cookies prevent XSS attacks
- Role-based access control enforced on API routes
- Input validation using Zod schemas
- CORS configured for security

## Troubleshooting

### MongoDB Connection Error
- Verify `MONGODB_URI` is correct
- Check MongoDB instance is running
- Ensure IP whitelist includes your connection IP

### Face Recognition Not Working
- Check browser webcam permissions
- Ensure good lighting for face detection
- Check browser console for errors
- Verify `face-api.js` models are loaded

### Authentication Issues
- Clear cookies and login again
- Check JWT secret matches in `.env.local`
- Verify token expiry not exceeded

## Development Guidelines

### Adding New Features
1. Create database models in `lib/db/models.ts`
2. Create API routes in `app/api/`
3. Create validation schemas in `lib/utils/validation.ts`
4. Implement frontend components in `components/`
5. Add proper error handling and user feedback

### Code Style
- Use TypeScript for type safety
- Follow React hooks best practices
- Use Tailwind CSS for styling
- Implement proper error boundaries
- Add toast notifications for user feedback

## Future Enhancements

- [ ] Integration with InsightFace for production-grade face recognition
- [ ] Mobile app with React Native
- [ ] Real-time notifications
- [ ] Integration with university management systems
- [ ] Advanced analytics and insights
- [ ] Multi-language support
- [ ] Accessibility improvements
- [ ] Performance optimization

## Support & Contribution

For issues, feature requests, or contributions, please refer to the main project documentation.

## License

Proprietary - Smart Attendance AI System

---

**Last Updated**: June 2026
**Version**: 1.0.0
