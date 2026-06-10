import { connectDB } from "@/lib/db/connection";
import { UserModel, TeacherModel } from "@/lib/db/models";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { NextRequest, NextResponse } from "next/server";
import { createTeacherSchema } from "@/lib/utils/validation";

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1];
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const teachers = await TeacherModel.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(teachers);
  } catch (error) {
    console.error("Error fetching teachers:", error);
    return NextResponse.json(
      { error: "Failed to fetch teachers" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1];
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded || decoded.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    const validation = createTeacherSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid input",
          details: validation.error.errors,
        },
        { status: 400 },
      );
    }

    await connectDB();

    // Check existing user
    const existingUser = await UserModel.findOne({ email: body.email });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 },
      );
    }

    // Create User
    const hashedPassword = await hashPassword(body.password);

    const user = await UserModel.create({
      fullName: body.fullName,
      email: body.email,
      password: hashedPassword,
      role: "teacher",
    });

    // Create Teacher (backend generated fields)
    const teacher = await TeacherModel.create({
      userId: user._id,
      department: body.department,
      specialization: body.specialization || "",
      courses: [],
      employeeId: `EMP-${Date.now()}`,
    });

    return NextResponse.json(
      {
        message: "Teacher created successfully",
        teacher: {
          id: teacher._id,
          name: user.fullName,
          email: user.email,
          department: teacher.department,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating teacher:", error);

    return NextResponse.json(
      { error: "Failed to create teacher" },
      { status: 500 },
    );
  }
}
