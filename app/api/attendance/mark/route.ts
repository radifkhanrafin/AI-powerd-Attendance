import { connectDB } from '@/lib/db/connection'
import { AttendanceSession, Student } from '@/lib/db/models'
import { verifyToken } from '@/lib/auth/jwt'
import { NextRequest, NextResponse } from 'next/server'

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

    if (!body.sessionId || !body.studentId) {
      return NextResponse.json(
        { error: 'Session ID and Student ID are required' },
        { status: 400 }
      )
    }

    await connectDB()

    const session = await AttendanceSession.findById(body.sessionId)
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    // Check if teacher owns this session
    if (session.instructor.toString() !== decoded.userId) {
      return NextResponse.json(
        { error: 'You can only mark attendance for your own sessions' },
        { status: 403 }
      )
    }

    // Check if student exists
    const student = await Student.findById(body.studentId)
    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Find or create attendance record
    const recordIndex = session.attendanceRecords.findIndex(
      (record: any) => record.student?.toString() === body.studentId
    )

    if (recordIndex !== -1) {
      // Update existing record
      session.attendanceRecords[recordIndex] = {
        student: body.studentId,
        isPresent: body.isPresent !== false,
        markedAt: new Date(),
        faceConfidence: body.faceConfidence || null,
      }
    } else {
      // Create new record
      session.attendanceRecords.push({
        student: body.studentId,
        isPresent: body.isPresent !== false,
        markedAt: new Date(),
        faceConfidence: body.faceConfidence || null,
      })
    }

    await session.save()

    return NextResponse.json({
      success: true,
      message: 'Attendance marked successfully',
      record: {
        studentId: body.studentId,
        isPresent: body.isPresent !== false,
      },
    })
  } catch (error) {
    console.error('Error marking attendance:', error)
    return NextResponse.json(
      { error: 'Failed to mark attendance' },
      { status: 500 }
    )
  }
}
