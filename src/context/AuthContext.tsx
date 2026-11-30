import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { User, UserRole } from '@/types'
import * as authApi from '@/api/auth.api'

// ─── Keys must match api/client.ts ─────────────────────────────────────────────
const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<UserRole>
  logout: () => void
  register: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    agencyName?: string
  ) => Promise<UserRole>
  updateUser: (data: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// ─── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // isLoading is ONLY true during the initial token check on mount
  const [isLoading, setIsLoading] = useState(true)

  // ── On mount: verify existing token ─────────────────────────────────────────
  useEffect(() => {
    const verify = async () => {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY)
      if (!token) {
        setIsLoading(false)
        return
      }
      try {
        const me = await authApi.getMe()
        if (me) setUser(me)
      } catch {
        localStorage.removeItem(ACCESS_TOKEN_KEY)
        localStorage.removeItem(REFRESH_TOKEN_KEY)
      } finally {
        setIsLoading(false)
      }
    }
    verify()
  }, [])

  // ── Login ────────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string): Promise<UserRole> => {
    const { accessToken, refreshToken, user: me } = await authApi.login({ email, password })
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    setUser(me)
    return me.role as UserRole
  }, [])

  // ── Register ─────────────────────────────────────────────────────────────────
  const register = useCallback(async (
    name: string,
    email: string,
    password: string,
    role: UserRole = 'USER',
    agencyName?: string,
  ): Promise<UserRole> => {
    const { accessToken, refreshToken, user: me } = await authApi.register({
      name, email, password, role, agencyName,
    })
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    setUser(me)
    return me.role as UserRole
  }, [])

  // ── Logout ───────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    authApi.logout()
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    setUser(null)
  }, [])

  // ── Update user in state ─────────────────────────────────────────────────────
  const updateUser = useCallback((data: Partial<User>) => {
    setUser(prev => (prev ? { ...prev, ...data } : null))
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, logout, register, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ───────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
