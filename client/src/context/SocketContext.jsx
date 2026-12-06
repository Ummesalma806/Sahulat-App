import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell } from 'lucide-react'
import api, { API_URL } from '../api/axios'
import { useAuth } from './AuthContext'

const LiveContext = createContext(null)
export const useLive = () => useContext(LiveContext)

// Socket connection + notifications (unread count, mark as read) ek jagah
export function LiveProvider({ children }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState(null)
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user) {
      setItems([])
      setUnread(0)
      return
    }
    let active = true
    // 1) DB se purani notifications
    api.get('/notifications')
      .then((r) => {
        if (active) {
          setItems(r.data.items)
          setUnread(r.data.unread)
        }
      })
      .catch(() => {})
    // 2) JWT ke saath live socket
    const s = io(API_URL, { auth: { token: localStorage.getItem('token') } })
    s.on('notification', (n) => {
      setItems((prev) => [n, ...prev])
      setUnread((u) => u + 1)
      setToast(n)
    })
    setSocket(s)
    return () => {
      active = false
      s.disconnect()
      setSocket(null)
    }
  }, [user?.id])

  // Toast 4 second baad khud hat jaye
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const markRead = useCallback(async (id) => {
    const target = items.find((n) => n._id === id)
    if (!target || target.read) return
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)))
    setUnread((u) => Math.max(0, u - 1))
    try { await api.patch(`/notifications/${id}/read`) } catch { /* ignore */ }
  }, [items])

  const markAllRead = useCallback(async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnread(0)
    try { await api.patch('/notifications/read-all') } catch { /* ignore */ }
  }, [])

  return (
    <LiveContext.Provider value={{ socket, items, unread, markRead, markAllRead }}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast._id}
            initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }}
            className="fixed top-20 right-4 z-[60] max-w-xs bg-stone-900 text-white rounded-2xl shadow-2xl p-4 flex gap-3 border border-white/10"
          >
            <span className="shrink-0 grid place-items-center w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500">
              <Bell size={16} />
            </span>
            <div>
              <p className="font-bold text-sm">{toast.title}</p>
              <p className="text-xs text-stone-300 mt-0.5">{toast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </LiveContext.Provider>
  )
}
