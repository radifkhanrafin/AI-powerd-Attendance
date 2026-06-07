'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/context'
import toast from 'react-hot-toast'

interface Teacher {
  _id: string
  department: string
  qualifications: string[]
  userId: {
    name: string
    email: string
  }
}

export default function TeachersPage() {
  const { authToken, user } = useAuth()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    qualifications: '',
  })

  useEffect(() => {
    if (user?.role !== 'admin') {
      toast.error('Only admins can access this page')
      return
    }

    const fetchTeachers = async () => {
      try {
        if (!authToken) return

        const response = await fetch('/api/teachers', {
          headers: { Authorization: `Bearer ${authToken}` },
        })

        if (!response.ok) throw new Error('Failed to fetch teachers')

        const data = await response.json()
        setTeachers(data)
      } catch (error) {
        toast.error('Error fetching teachers')
      } finally {
        setIsLoading(false)
      }
    }

    fetchTeachers()
  }, [authToken, user])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (!authToken) return

      const response = await fetch('/api/teachers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          ...formData,
          qualifications: formData.qualifications ? [formData.qualifications] : [],
        }),
      })

      if (!response.ok) throw new Error('Failed to add teacher')

      const newTeacher = await response.json()
      setTeachers((prev) => [...prev, newTeacher])
      setFormData({ name: '', email: '', password: '', department: '', qualifications: '' })
      setShowForm(false)
      toast.success('Teacher added successfully!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error adding teacher')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teachers Management</h1>
          <p className="text-gray-600 mt-1">Manage all teachers in the system</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
        >
          {showForm ? 'Cancel' : 'Add Teacher'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Teacher</h3>
          <form onSubmit={handleAddTeacher} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Department</option>
              <option value="CSE">Computer Science & Engineering</option>
              <option value="ECE">Electronics & Communication</option>
              <option value="MECH">Mechanical Engineering</option>
              <option value="CIVIL">Civil Engineering</option>
            </select>
            <input
              type="text"
              name="qualifications"
              placeholder="Qualifications (e.g., Ph.D. in CS)"
              value={formData.qualifications}
              onChange={handleInputChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
            >
              Add Teacher
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Department</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Qualifications</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                  </td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-600">
                    No teachers found
                  </td>
                </tr>
              ) : (
                teachers.map((teacher) => (
                  <tr key={teacher._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{teacher.userId.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{teacher.userId.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{teacher.department}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {teacher.qualifications.join(', ') || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
