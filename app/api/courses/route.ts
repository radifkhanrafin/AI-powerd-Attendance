import { connectDB } from '@/lib/db/connection'
import { CourseModel, TeacherModel } from '@/lib/db/models'
import { verifyAccessToken } from '@/lib/auth/jwt'
import { NextRequest, NextResponse } from 'next/server'
import { createCourseSchema } from '@/lib/utils/validation'

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1]
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const decoded = verifyAccessToken(token)
    if (!decoded) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    await connectDB()
    const courses = await CourseModel.find()
      .populate('instructor', 'name email')
      .populate('students', 'userId')
      .sort({ createdAt: -1 })

    return NextResponse.json(courses)
  } catch (error) {
    console.error('Error fetching courses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1]
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const decoded = verifyAccessToken(token)
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validation = createCourseSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.errors },
        { status: 400 }
      )
    }

    await connectDB()

    // Verify instructor exists
    const instructor = await TeacherModel.findById(body.instructorId)
    if (!instructor) {
      return NextResponse.json(
        { error: 'Instructor not found' },
        { status: 404 }
      )
    }

    const course = await CourseModel.create({
      code: body.code,
      title: body.title,
      description: body.description || '',
      instructor: instructor._id,
      students: [],
      sessions: [],
    })

    // Add course to teacher
    instructor.courses.push(course._id)
    await instructor.save()

    return NextResponse.json(
      {
        id: course._id,
        code: course.code,
        title: course.title,
        description: course.description,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating course:', error)
    return NextResponse.json(
      { error: 'Failed to create course' },
      { status: 500 }
    )
  }
}
