import { connectDB } from '@/lib/db/connection'
import { AttendanceSession, Course, Student } from '@/lib/db/models'
import { verifyToken } from '@/lib/auth/jwt'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1]
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('courseId')

    let query: any = {}
    if (courseId) {
      query.course = courseId
    }

    const sessions = await AttendanceSession.find(query)
      .populate('course', 'code title')
      .populate('instructor', 'name')
      .sort({ date: -1 })

    return NextResponse.json(sessions)
  } catch (error) {
    console.error('Error fetching attendance sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attendance sessions' },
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

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== 'teacher') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    const body = await request.json()

    if (!body.courseId || !body.sessionName) {
      return NextResponse.json(
        { error: 'Course ID and session name are required' },
        { status: 400 }
      )
    }

    await connectDB()

    // Verify course exists and user is instructor
    const course = await Course.findById(body.courseId)
    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    if (course.instructor.toString() !== decoded.userId) {
      return NextResponse.json(
        { error: 'You are not the instructor of this course' },
        { status: 403 }
      )
    }

    const session = await AttendanceSession.create({
      course: course._id,
      instructor: decoded.userId,
      sessionName: body.sessionName,
      date: new Date(body.date || new Date()),
      startTime: body.startTime || new Date(),
      endTime: null,
      status: 'in_progress',
      attendanceRecords: [],
      faceEmbeddings: [],
    })

    return NextResponse.json(
      {
        id: session._id,
        sessionName: session.sessionName,
        status: session.status,
        date: session.date,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating attendance session:', error)
    return NextResponse.json(
      { error: 'Failed to create attendance session' },
      { status: 500 }
    )
  }
}
