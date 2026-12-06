import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { LogoMark } from './Logo'

// Entry animation: logo draw hota hai, naam letter by letter aata hai
export default function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-stone-950 flex flex-col items-center justify-center overflow-hidden"
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="absolute w-[28rem] h-[28rem] rounded-full bg-orange-600/30 blur-3xl"
        animate={{ scale: [1, 1.25, 1], x: [-60, 40, -60] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-80 h-80 rounded-full bg-pink-600/25 blur-3xl"
        animate={{ scale: [1.2, 1, 1.2], x: [60, -40, 60], y: [40, -30, 40] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        initial={{ scale: 0.5, opacity: 0, rotate: -12 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 12 }}
        className="relative"
      >
        <LogoMark size={104} draw />
      </motion.div>

      <div className="relative mt-6 flex text-5xl font-extrabold tracking-tight text-white">
        {'Sahulat'.split('').map((ch, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 + i * 0.07, duration: 0.5 }}
          >
            {ch}
          </motion.span>
        ))}
      </div>

      <motion.p
        className="relative mt-3 text-sm tracking-[0.3em] uppercase text-orange-200/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
      >
        One app for everyday services
      </motion.p>

      <div className="relative mt-10 w-48 h-1 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-orange-400 via-rose-400 to-pink-400"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 2.3, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  )
}
