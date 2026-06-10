import { connectDB } from "@/lib/db/connection";
import { UserModel, StudentModel } from "@/lib/db/models";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { NextRequest, NextResponse } from "next/server";
import { createStudentSchema } from "@/lib/utils/validation";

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
    const students = await StudentModel.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(students);
  } catch (error) {
    console.error("Error fetching students:", error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.email || !body.password || !body.fullName || !body.department) {
      return NextResponse.json(
        { error: "Missing required fields: email, password, fullName, and department are required" },
        { status: 400 },
      );
    }

    await connectDB();

    const existingUser = await UserModel.findOne({ email: body.email });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 },
      );
    }

    const hashedPassword = await hashPassword(body.password);

    const user = await UserModel.create({
      fullName: body.fullName,
      email: body.email,
      password: hashedPassword,
      role: "student",
    });

    try {
      await StudentModel.create({
        userId: user._id,
        rollNumber: body.registrationNumber || `STU-${Date.now()}`,
        department: body.department,
        semester: body.semester || 1,
        courses: [],
        faceEmbeddings: [],
        attendancePercentage: 0,
      });
    } catch (profileError) {
      // Roll back user creation to avoid orphaned records
      await UserModel.findByIdAndDelete(user._id);
      throw profileError;
    }

    return NextResponse.json(
      {
        message: "Student created successfully",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating student:", error);

    return NextResponse.json(
      { error: "Failed to create student" },
      { status: 500 },
    );
  }
}
