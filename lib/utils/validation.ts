import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['admin', 'teacher', 'student']),
});

export const createStudentSchema = z.object({
  userId: z.string(),
  rollNumber: z.string().min(3, 'Roll number is required'),
  department: z.string().min(2, 'Department is required'),
  semester: z.number().min(1).max(8, 'Semester must be between 1-8'),
});

export const createTeacherSchema = z.object({
  userId: z.string(),
  employeeId: z.string().min(3, 'Employee ID is required'),
  department: z.string().min(2, 'Department is required'),
  specialization: z.string().optional(),
});

export const createCourseSchema = z.object({
  code: z.string().min(3, 'Course code is required'),
  name: z.string().min(3, 'Course name is required'),
  description: z.string().optional(),
  teacherId: z.string(),
  department: z.string().min(2, 'Department is required'),
  semester: z.number().min(1).max(8),
  creditHours: z.number().min(1).max(4),
});

export const createAttendanceSessionSchema = z.object({
  courseId: z.string(),
  date: z.string().or(z.date()),
  startTime: z.string().or(z.date()),
  endTime: z.string().or(z.date()),
});

export const updateAttendanceRecordSchema = z.object({
  status: z.enum(['present', 'absent', 'late']),
  editReason: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type CreateAttendanceSessionInput = z.infer<typeof createAttendanceSessionSchema>;
export type UpdateAttendanceRecordInput = z.infer<typeof updateAttendanceRecordSchema>;
