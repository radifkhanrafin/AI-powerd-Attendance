'use client'

import { useAuth } from '@/lib/auth/context'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  label: string
  href: string
  roles: string[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', roles: ['admin', 'teacher', 'student'] },
  { label: 'Students', href: '/dashboard/students', roles: ['admin'] },
  { label: 'Teachers', href: '/dashboard/teachers', roles: ['admin'] },
  { label: 'Courses', href: '/dashboard/courses', roles: ['admin', 'teacher'] },
  { label: 'Attendance', href: '/dashboard/attendance', roles: ['teacher', 'student'] },
  { label: 'Reports', href: '/dashboard/reports', roles: ['admin', 'teacher', 'student'] },
]

export default function Sidebar() {
  const { user } = useAuth()
  const pathname = usePathname()

  const filteredItems = navItems.filter((item) =>
    user && item.roles.includes(user.role) ? true : false
  )

  return (
    <aside className="w-64 bg-gray-900 text-white p-6 h-screen overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">SmartAttend AI</h1>
        <p className="text-sm text-gray-400 mt-1">Face Recognition Attendance</p>
      </div>

      <nav className="space-y-2">
        {filteredItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-4 py-2 rounded-lg transition ${
              pathname === item.href
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-gray-700">
        <p className="text-sm text-gray-400 mb-2">Logged in as:</p>
        <p className="text-sm font-medium">{user?.name}</p>
        <p className="text-xs text-gray-500 capitalize mt-1">{user?.role}</p>
      </div>
    </aside>
  )
}
