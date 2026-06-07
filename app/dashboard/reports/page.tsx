'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/context'
import { useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'

interface ReportData {
  course: {
    id: string
    code: string
    title: string
    instructor: { name: string; email: string }
    totalSessions: number
  }
  statistics: Record<string, any>
}

export default function ReportsPage() {
  const { authToken } = useAuth()
  const searchParams = useSearchParams()
  const courseId = searchParams.get('courseId')
  const [report, setReport] = useState<ReportData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchReport = async () => {
      try {
        if (!authToken || !courseId) {
          setIsLoading(false)
          return
        }

        const response = await fetch(`/api/reports?courseId=${courseId}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        })

        if (!response.ok) throw new Error('Failed to fetch report')

        const data = await response.json()
        setReport(data)
      } catch (error) {
        toast.error('Error fetching report')
      } finally {
        setIsLoading(false)
      }
    }

    fetchReport()
  }, [authToken, courseId])

  const handleDownloadCSV = async () => {
    try {
      if (!authToken || !courseId) return

      const response = await fetch(`/api/reports?courseId=${courseId}&format=csv`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })

      if (!response.ok) throw new Error('Failed to download report')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `attendance_${courseId}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success('Report downloaded successfully!')
    } catch (error) {
      toast.error('Error downloading report')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Reports</h1>
          <p className="text-gray-600 mt-1">View and download attendance reports</p>
        </div>
        {report && (
          <button
            onClick={handleDownloadCSV}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
          >
            Download CSV
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : !courseId ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600 mb-4">Select a course to view its attendance report</p>
          <p className="text-sm text-gray-500">Use the course list page to select a course</p>
        </div>
      ) : !report ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">No report data available</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{report.course.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded">
                <p className="text-sm text-gray-600">Course Code</p>
                <p className="text-lg font-semibold text-gray-900">{report.course.code}</p>
              </div>
              <div className="bg-green-50 p-4 rounded">
                <p className="text-sm text-gray-600">Instructor</p>
                <p className="text-lg font-semibold text-gray-900">{report.course.instructor.name}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded">
                <p className="text-sm text-gray-600">Total Sessions</p>
                <p className="text-lg font-semibold text-gray-900">{report.course.totalSessions}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded">
                <p className="text-sm text-gray-600">Students</p>
                <p className="text-lg font-semibold text-gray-900">{Object.keys(report.statistics).length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Student ID</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Total Classes</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Classes Attended</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(report.statistics).map(([, stats]: [string, any]) => (
                    <tr key={stats.studentId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{stats.studentId}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{stats.totalClasses}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{stats.classesAttended}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        <span
                          className={`px-3 py-1 rounded-full ${
                            parseFloat(stats.percentage) >= 75
                              ? 'bg-green-100 text-green-800'
                              : parseFloat(stats.percentage) >= 60
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {stats.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
