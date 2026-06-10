'use client'

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react'
import { UserRole } from '../types'

interface AuthUser {
  id: string
  email: string
  fullName: string
  role: UserRole
  profileImage?: string
}

interface AuthContextType {
  user: AuthUser | null
  accessToken: string | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // =========================
  // INIT AUTH ON PAGE LOAD
  // =========================
  useEffect(() => {
    initAuth()
  }, [])

  async function initAuth() {
    try {
      const token = localStorage.getItem('accessToken')

      if (!token) {
        setLoading(false)
        return
      }

      setAccessToken(token)

      const res = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await res.json()

      if (res.ok && data.user) {
        setUser(data.user)
      } else {
        localStorage.removeItem('accessToken')
        setUser(null)
        setAccessToken(null)
      }
    } catch (err) {
      console.error('Auth init error:', err)
      setUser(null)
      setAccessToken(null)
      localStorage.removeItem('accessToken')
    } finally {
      setLoading(false)
    }
  }

  // =========================
  // LOGIN
  // =========================
  async function login(email: string, password: string) {
    try {
      setLoading(true)
      setError(null)

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Login failed')
      }

      setUser(data.user)
      setAccessToken(data.accessToken)
      localStorage.setItem('accessToken', data.accessToken)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Login failed'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // =========================
  // LOGOUT
  // =========================
  async function logout() {
    try {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
      })

      if (!res.ok) {
        console.error('Logout API returned status:', res.status)
      }
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setUser(null)
      setAccessToken(null)
      localStorage.removeItem('accessToken')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}