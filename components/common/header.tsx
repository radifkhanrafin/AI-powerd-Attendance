'use client'

import { useAuth } from '@/lib/auth/context'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function Header() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      router.push('/auth/login')
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
      <div>
        <h2 className="text-xl font-semibold text-gray-800">Welcome, {user?.name}</h2>
        <p className="text-sm text-gray-600">Manage your attendance system</p>
      </div>

      <button
        onClick={handleLogout}
        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
      >
        Logout
      </button>
    </header>
  )
}
