import mongoose, { Schema, Document, Model } from 'mongoose';
import { User, Student, Teacher, Course, AttendanceSession, FaceEmbedding, AttendanceRecord } from '../types';

// User Schema
const userSchema = new Schema<User & Document>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      required: true,
    },
    profileImage: String,
    phone: String,
  },
  { timestamps: true }
);

// Student Schema
const studentSchema = new Schema<Student & Document>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rollNumber: {
      type: String,
      required: true,
      unique: true,
    },
    department: {
      type: String,
      required: true,
    },
    semester: {
      type: Number,
      required: true,
    },
    courses: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],
    faceEmbeddings: [
      {
        type: Schema.Types.ObjectId,
        ref: 'FaceEmbedding',
      },
    ],
    attendancePercentage: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Teacher Schema
const teacherSchema = new Schema<Teacher & Document>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
    },
    department: {
      type: String,
      required: true,
    },
    specialization: {
      type: String,
    },
    courses: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],
  },
  { timestamps: true }
);

// Course Schema
const courseSchema = new Schema<Course & Document>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    teacherId: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    semester: {
      type: Number,
      required: true,
    },
    students: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    attendance: [
      {
        type: Schema.Types.ObjectId,
        ref: 'AttendanceSession',
      },
    ],
    creditHours: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// AttendanceSession Schema
const attendanceSessionSchema = new Schema<AttendanceSession & Document>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    teacherId: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed'],
      default: 'scheduled',
    },
    totalStudents: {
      type: Number,
      default: 0,
    },
    presentStudents: {
      type: Number,
      default: 0,
    },
    absentStudents: {
      type: Number,
      default: 0,
    },
    attendanceRecords: [
      {
        type: Schema.Types.ObjectId,
        ref: 'AttendanceRecord',
      },
    ],
    photoUrl: String,
  },
  { timestamps: true }
);

// FaceEmbedding Schema
const faceEmbeddingSchema = new Schema<FaceEmbedding & Document>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    embedding: {
      type: [Number],
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// AttendanceRecord Schema
const attendanceRecordSchema = new Schema<AttendanceRecord & Document>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'AttendanceSession',
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late'],
      default: 'absent',
    },
    confidence: {
      type: Number,
      default: 0,
    },
    verifiedAt: {
      type: Date,
      default: Date.now,
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Teacher',
    },
    manuallyEdited: {
      type: Boolean,
      default: false,
    },
    editedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    editedAt: Date,
    editReason: String,
  },
  { timestamps: true }
);

// Create or get models
export const UserModel: Model<User & Document> =
  mongoose.models.User || mongoose.model<User & Document>('User', userSchema);

export const StudentModel: Model<Student & Document> =
  mongoose.models.Student || mongoose.model<Student & Document>('Student', studentSchema);

export const TeacherModel: Model<Teacher & Document> =
  mongoose.models.Teacher || mongoose.model<Teacher & Document>('Teacher', teacherSchema);

export const CourseModel: Model<Course & Document> =
  mongoose.models.Course || mongoose.model<Course & Document>('Course', courseSchema);

export const AttendanceSessionModel: Model<AttendanceSession & Document> =
  mongoose.models.AttendanceSession ||
  mongoose.model<AttendanceSession & Document>('AttendanceSession', attendanceSessionSchema);

export const FaceEmbeddingModel: Model<FaceEmbedding & Document> =
  mongoose.models.FaceEmbedding ||
  mongoose.model<FaceEmbedding & Document>('FaceEmbedding', faceEmbeddingSchema);

export const AttendanceRecordModel: Model<AttendanceRecord & Document> =
  mongoose.models.AttendanceRecord ||
  mongoose.model<AttendanceRecord & Document>('AttendanceRecord', attendanceRecordSchema);
