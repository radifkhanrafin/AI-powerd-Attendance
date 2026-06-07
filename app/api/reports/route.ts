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
    const format = searchParams.get('format') || 'json'

    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      )
    }

    // Fetch course and attendance data
    const course = await Course.findById(courseId)
      .populate('instructor', 'name email')
      .populate('students')

    if (!course) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    // Check authorization for teachers and students
    if (
      decoded.role === 'teacher' &&
      course.instructor._id.toString() !== decoded.userId
    ) {
      return NextResponse.json(
        { error: 'You can only view your own course reports' },
        { status: 403 }
      )
    }

    const sessions = await AttendanceSession.find({ course: courseId })
      .sort({ date: -1 })

    // Calculate attendance statistics
    const attendanceStats: Record<string, any> = {}

    for (const student of course.students) {
      const attendedSessions = sessions.filter(
        (session) =>
          session.attendanceRecords &&
          session.attendanceRecords.some(
            (record: any) => record.student?.toString() === student._id.toString() && record.isPresent
          )
      )

      attendanceStats[student._id.toString()] = {
        studentId: student._id,
        totalClasses: sessions.length,
        classesAttended: attendedSessions.length,
        percentage: sessions.length > 0 ? ((attendedSessions.length / sessions.length) * 100).toFixed(2) : '0',
      }
    }

    if (format === 'csv') {
      // Generate CSV format
      let csv = 'Student ID,Total Classes,Classes Attended,Attendance %\n'
      for (const [, stats] of Object.entries(attendanceStats)) {
        const s = stats as any
        csv += `${s.studentId},${s.totalClasses},${s.classesAttended},${s.percentage}\n`
      }

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="attendance_${courseId}.csv"`,
        },
      })
    }

    return NextResponse.json({
      course: {
        id: course._id,
        code: course.code,
        title: course.title,
        instructor: course.instructor,
        totalSessions: sessions.length,
      },
      statistics: attendanceStats,
    })
  } catch (error) {
    console.error('Error generating report:', error)
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    )
  }
}
