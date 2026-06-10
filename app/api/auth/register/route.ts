import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connection';
import { UserModel, StudentModel, TeacherModel } from '@/lib/db/models';
import { hashPassword } from '@/lib/auth/password';
import { registerSchema } from '@/lib/utils/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { email, password, fullName, role } = validation.data;

    // Connect to database
    await connectDB();

    // Check if user exists
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await UserModel.create({
      email,
      password: hashedPassword,
      fullName,
      role,
    });

    // Create role-specific profile
    try {
      if (role === 'student') {
        await StudentModel.create({
          userId: user._id,
          rollNumber: `STU-${Date.now()}`,
          department: 'General',
          semester: 1,
        });
      } else if (role === 'teacher') {
        await TeacherModel.create({
          userId: user._id,
          employeeId: `EMP-${Date.now()}`,
          department: 'General',
        });
      }
    } catch (profileError) {
      // Roll back user creation to avoid orphaned records
      await UserModel.findByIdAndDelete(user._id);
      throw profileError;
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[v0] Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
