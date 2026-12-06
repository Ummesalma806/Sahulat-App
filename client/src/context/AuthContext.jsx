import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

// Role ke hisaab se home page
export const homePath = (role) => `/${role}`

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Page refresh par token se user wapas lao
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])

  const saveSession = (data) => {
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }

  const login = async (email, password) =>
    saveSession((await api.post('/auth/login', { email, password })).data)

  const registerUser = async (payload) =>
    saveSession((await api.post('/auth/register', payload)).data)

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const refreshUser = async () => {
    const res = await api.get('/auth/me')
    setUser(res.data.user)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, registerUser, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}
