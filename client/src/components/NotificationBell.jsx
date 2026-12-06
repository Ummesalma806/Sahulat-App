import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCheck } from 'lucide-react'
import { useLive } from '../context/SocketContext'

export default function NotificationBell() {
  const { items, unread, markRead, markAllRead } = useLive()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="relative grid place-items-center w-10 h-10 rounded-full hover:bg-stone-100 transition">
        <Bell size={20} className="text-stone-600" />
        {unread > 0 && (
          <motion.span key={unread} initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 grid place-items-center rounded-full bg-rose-500 text-white text-[11px] font-bold">
            {unread}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}
              className="absolute right-0 mt-2 w-80 max-w-[90vw] z-50 bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
                <p className="font-bold">Notifications</p>
                <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-orange-600 font-semibold">
                  <CheckCheck size={14} /> Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {items.length === 0 && <p className="p-6 text-center text-sm text-stone-400">No notifications yet</p>}
                {items.map((n) => (
                  <button key={n._id} onClick={() => markRead(n._id)}
                    className={`w-full text-left px-4 py-3 border-b border-stone-50 hover:bg-stone-50 flex gap-3 ${n.read ? '' : 'bg-orange-50/60'}`}>
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-stone-200' : 'bg-orange-500'}`} />
                    <span>
                      <span className="block text-sm font-semibold text-stone-900">{n.title}</span>
                      <span className="block text-xs text-stone-500">{n.message}</span>
                      <span className="block text-[11px] text-stone-400 mt-0.5">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
