import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Wallet } from 'lucide-react'
import Logo from './Logo'
import NotificationBell from './NotificationBell'
import { useAuth, homePath } from '../context/AuthContext'

// Login ke baad wala navbar
export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="print:hidden sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to={homePath(user.role)}><Logo size={32} /></Link>
        <div className="flex items-center gap-3 text-sm">
          {user.role === 'customer' && (
            <span className="hidden sm:flex items-center gap-1.5 bg-orange-50 text-orange-700 font-semibold px-3 py-1.5 rounded-full">
              <Wallet size={15} /> PKR {user.walletBalance}
            </span>
          )}
          <NotificationBell />
          <div className="flex items-center gap-2">
            <span className="grid place-items-center w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 text-white font-bold">
              {user.name?.[0]?.toUpperCase()}
            </span>
            <div className="hidden sm:block leading-tight">
              <p className="font-semibold text-stone-900">{user.name}</p>
              <p className="text-xs text-stone-500 capitalize">{user.role}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-1 text-stone-500 hover:text-red-600 transition">
            <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
