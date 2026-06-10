import {
  loginSchema,
  registerSchema,
  createStudentSchema,
  createTeacherSchema,
  createCourseSchema,
  createAttendanceSessionSchema,
  updateAttendanceRecordSchema,
} from '@/lib/utils/validation';

describe('Validation schemas', () => {
  describe('loginSchema', () => {
    it('should accept valid email and password', () => {
      const result = loginSchema.safeParse({
        email: 'user@example.com',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'password123',
      });
      expect(result.success).toBe(false);
    });

    it('should reject short password (< 6 chars)', () => {
      const result = loginSchema.safeParse({
        email: 'user@example.com',
        password: '12345',
      });
      expect(result.success).toBe(false);
    });

    it('should reject missing fields', () => {
      expect(loginSchema.safeParse({}).success).toBe(false);
      expect(loginSchema.safeParse({ email: 'a@b.com' }).success).toBe(false);
      expect(loginSchema.safeParse({ password: 'abcdef' }).success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    const validInput = {
      email: 'user@example.com',
      password: 'password123',
      fullName: 'John Doe',
      role: 'student' as const,
    };

    it('should accept valid registration data', () => {
      expect(registerSchema.safeParse(validInput).success).toBe(true);
    });

    it('should accept all valid roles', () => {
      for (const role of ['admin', 'teacher', 'student']) {
        expect(registerSchema.safeParse({ ...validInput, role }).success).toBe(true);
      }
    });

    it('should reject invalid role', () => {
      expect(
        registerSchema.safeParse({ ...validInput, role: 'superadmin' }).success,
      ).toBe(false);
    });

    it('should reject short name (< 2 chars)', () => {
      expect(
        registerSchema.safeParse({ ...validInput, fullName: 'A' }).success,
      ).toBe(false);
    });
  });

  describe('createStudentSchema', () => {
    const valid = {
      userId: '507f1f77bcf86cd799439011',
      rollNumber: 'STU-001',
      department: 'CS',
      semester: 3,
    };

    it('should accept valid student data', () => {
      expect(createStudentSchema.safeParse(valid).success).toBe(true);
    });

    it('should reject semester out of range', () => {
      expect(
        createStudentSchema.safeParse({ ...valid, semester: 0 }).success,
      ).toBe(false);
      expect(
        createStudentSchema.safeParse({ ...valid, semester: 9 }).success,
      ).toBe(false);
    });

    it('should reject short rollNumber', () => {
      expect(
        createStudentSchema.safeParse({ ...valid, rollNumber: 'AB' }).success,
      ).toBe(false);
    });
  });

  describe('createTeacherSchema', () => {
    const valid = {
      userId: '507f1f77bcf86cd799439011',
      employeeId: 'EMP-001',
      department: 'CS',
    };

    it('should accept valid teacher data', () => {
      expect(createTeacherSchema.safeParse(valid).success).toBe(true);
    });

    it('should accept optional specialization', () => {
      expect(
        createTeacherSchema.safeParse({ ...valid, specialization: 'ML' }).success,
      ).toBe(true);
    });

    it('should reject short employeeId', () => {
      expect(
        createTeacherSchema.safeParse({ ...valid, employeeId: 'EM' }).success,
      ).toBe(false);
    });
  });

  describe('createCourseSchema', () => {
    const valid = {
      code: 'CS101',
      name: 'Intro to CS',
      teacherId: '507f1f77bcf86cd799439011',
      department: 'CS',
      semester: 1,
      creditHours: 3,
    };

    it('should accept valid course data', () => {
      expect(createCourseSchema.safeParse(valid).success).toBe(true);
    });

    it('should accept optional description', () => {
      expect(
        createCourseSchema.safeParse({ ...valid, description: 'A course' }).success,
      ).toBe(true);
    });

    it('should reject creditHours out of range', () => {
      expect(
        createCourseSchema.safeParse({ ...valid, creditHours: 0 }).success,
      ).toBe(false);
      expect(
        createCourseSchema.safeParse({ ...valid, creditHours: 5 }).success,
      ).toBe(false);
    });

    it('should reject semester out of range', () => {
      expect(
        createCourseSchema.safeParse({ ...valid, semester: 0 }).success,
      ).toBe(false);
      expect(
        createCourseSchema.safeParse({ ...valid, semester: 9 }).success,
      ).toBe(false);
    });
  });

  describe('createAttendanceSessionSchema', () => {
    it('should accept valid attendance session with string dates', () => {
      const result = createAttendanceSessionSchema.safeParse({
        courseId: '507f1f77bcf86cd799439011',
        date: '2025-06-10',
        startTime: '09:00',
        endTime: '10:30',
      });
      expect(result.success).toBe(true);
    });

    it('should accept Date objects', () => {
      const result = createAttendanceSessionSchema.safeParse({
        courseId: '507f1f77bcf86cd799439011',
        date: new Date(),
        startTime: new Date(),
        endTime: new Date(),
      });
      expect(result.success).toBe(true);
    });

    it('should reject missing courseId', () => {
      const result = createAttendanceSessionSchema.safeParse({
        date: '2025-06-10',
        startTime: '09:00',
        endTime: '10:30',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('updateAttendanceRecordSchema', () => {
    it('should accept valid status values', () => {
      for (const status of ['present', 'absent', 'late']) {
        expect(
          updateAttendanceRecordSchema.safeParse({ status }).success,
        ).toBe(true);
      }
    });

    it('should reject invalid status', () => {
      expect(
        updateAttendanceRecordSchema.safeParse({ status: 'excused' }).success,
      ).toBe(false);
    });

    it('should accept optional editReason', () => {
      expect(
        updateAttendanceRecordSchema.safeParse({
          status: 'late',
          editReason: 'Stuck in traffic',
        }).success,
      ).toBe(true);
    });
  });
});
