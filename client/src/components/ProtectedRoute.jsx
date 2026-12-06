import { Navigate } from 'react-router-dom'
import { useAuth, homePath } from '../context/AuthContext'

// Login na ho to /login par. Role galat ho to apne home par.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-8 text-slate-500">Loading...</p>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homePath(user.role)} replace />
  return children
}
