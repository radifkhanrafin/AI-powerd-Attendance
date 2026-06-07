'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/context'
import toast from 'react-hot-toast'

interface Course {
  _id: string
  code: string
  title: string
  description: string
  students: any[]
}

interface Teacher {
  _id: string
  userId: {
    fullName: string
    email: string
  }
}

export default function CoursesPage() {
  const { accessToken, user } = useAuth()

  const [courses, setCourses] = useState<Course[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    instructorId: '',
  })

  // ================= FETCH DATA =================
  useEffect(() => {
    const loadData = async () => {
      try {
        if (!accessToken) return

        setLoading(true)

        // -------- COURSES --------
        const courseRes = await fetch('/api/courses', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })

        const courseData = await courseRes.json()

        if (courseRes.ok) {
          setCourses(courseData)
        }

        // -------- TEACHERS (admin only) --------
        if (user?.role === 'admin') {
          const teacherRes = await fetch('/api/teachers', {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          })

          const teacherData = await teacherRes.json()

          if (teacherRes.ok) {
            setTeachers(teacherData)
          }
        }
      } catch (err) {
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [accessToken, user])

  // ================= INPUT =================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  // ================= ADD COURSE =================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (!accessToken) return

      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create course')
      }

      setCourses((prev) => [...prev, data])

      setFormData({
        code: '',
        title: '',
        description: '',
        instructorId: '',
      })

      setShowForm(false)

      toast.success('Course created successfully!')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error')
    }
  }

  // ================= UI =================
  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="text-gray-500">Manage all courses</p>
        </div>

        {user?.role === 'admin' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            {showForm ? 'Close' : 'Add Course'}
          </button>
        )}
      </div>

      {/* FORM */}
      {showForm && user?.role === 'admin' && (
        <form
          onSubmit={handleSubmit}
          className="grid md:grid-cols-2 gap-4 bg-white p-4 rounded shadow"
        >
          <input
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="Course Code"
            className="border p-2 rounded"
            required
          />

          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Course Title"
            className="border p-2 rounded"
            required
          />

          <select
            name="instructorId"
            value={formData.instructorId}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          >
            <option value="">Select Teacher</option>
            {teachers.map((t) => (
              <option key={t._id} value={t._id}>
                {t.userId?.fullName || 'No Name'}
              </option>
            ))}
          </select>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="border p-2 rounded md:col-span-2"
            placeholder="Description"
          />

          <button
            type="submit"
            className="bg-green-600 text-white py-2 rounded md:col-span-2"
          >
            Create Course
          </button>
        </form>
      )}

      {/* LOADING */}
      {loading && <p>Loading...</p>}

      {/* EMPTY STATE */}
      {!loading && courses.length === 0 && (
        <p className="text-gray-500">No courses found</p>
      )}

      {/* COURSE LIST */}
      <div className="grid md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <div
            key={course._id}
            className="border p-4 rounded shadow hover:shadow-md transition"
          >
            <h2 className="font-bold">{course.title}</h2>
            <p className="text-sm text-gray-500">{course.code}</p>
            <p className="mt-2">{course.description}</p>
            <p className="text-sm mt-2">
              Students: {course.students?.length || 0}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}