export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  _id?: string;
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  profileImage?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Student {
  _id?: string;
  userId: string;
  rollNumber: string;
  department: string;
  semester: number;
  courses: string[]; // Course IDs
  faceEmbeddings: string[]; // FaceEmbedding IDs
  attendancePercentage: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Teacher {
  _id?: string;
  userId: string;
  employeeId: string;
  department: string;
  specialization: string;
  courses: string[]; // Course IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface Course {
  _id?: string;
  code: string;
  name: string;
  description?: string;
  teacherId: string;
  department: string;
  semester: number;
  students: string[]; // Student IDs
  attendance: string[]; // AttendanceSession IDs
  creditHours: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceSession {
  _id?: string;
  courseId: string;
  teacherId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  status: 'scheduled' | 'ongoing' | 'completed';
  totalStudents: number;
  presentStudents: number;
  absentStudents: number;
  attendanceRecords: AttendanceRecord[];
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceRecord {
  _id?: string;
  sessionId: string;
  studentId: string;
  status: 'present' | 'absent' | 'late';
  confidence: number; // Face recognition confidence (0-1)
  verifiedAt: Date;
  verifiedBy: string; // Teacher ID
  manuallyEdited: boolean;
  editedBy?: string;
  editedAt?: Date;
  editReason?: string;
}

export interface FaceEmbedding {
  _id?: string;
  studentId: string;
  embedding: number[]; // 512-dimensional embedding
  imageUrl: string;
  confidence: number;
  uploadedAt: Date;
}

export interface AttendanceReport {
  _id?: string;
  studentId: string;
  courseId: string;
  totalSessions: number;
  presentSessions: number;
  absentSessions: number;
  lateSessions: number;
  attendancePercentage: number;
  generatedAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}
