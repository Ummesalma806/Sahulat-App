import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, BadgeCheck, Radio, Wallet } from 'lucide-react'
import Logo from './Logo'

const POINTS = [
  { icon: Radio, text: 'Live booking updates, every step' },
  { icon: Wallet, text: 'Retry-safe wallet payments' },
  { icon: BadgeCheck, text: 'Verified service providers' },
]

// Left: animated brand panel, Right: form
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative overflow-hidden bg-stone-950 text-white p-12 flex-col justify-between">
        <div className="absolute inset-0 bg-grid" />
        <motion.div
          className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-orange-600/40 blur-3xl"
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-pink-600/30 blur-3xl"
          animate={{ x: [0, -50, 0], y: [0, -40, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative"><Logo dark /></div>
        <div className="relative">
          <motion.h2
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="text-4xl font-extrabold leading-tight"
          >
            Everyday services,<br /><span className="gradient-text">one simple app.</span>
          </motion.h2>
          <div className="mt-8 space-y-3">
            {POINTS.map((p, i) => (
              <motion.div
                key={p.text}
                initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.15 }}
                className="flex items-center gap-3 bg-white/5 border border-white/10 backdrop-blur rounded-xl px-4 py-3 w-fit"
              >
                <p.icon size={18} className="text-orange-300" />
                <span className="text-sm text-stone-200">{p.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-stone-500">Sahulat · FemHack 2026</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-stone-50">
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-orange-600 mb-6">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <div className="lg:hidden mb-6"><Logo /></div>
          <h1 className="text-3xl font-extrabold text-stone-900">{title}</h1>
          <p className="text-stone-500 mt-1 mb-6">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  )
}
