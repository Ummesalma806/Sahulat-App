import { motion } from 'framer-motion'

// Logo: gradient badge + ghar (service) + checkmark (kaam ho gaya)
export function LogoMark({ size = 40, draw = false }) {
  const anim = draw
    ? {
        initial: { pathLength: 0 },
        animate: { pathLength: 1 },
        transition: { duration: 1.1, ease: 'easeInOut', delay: 0.35 },
      }
    : {}
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="Sahulat logo">
      <defs>
        <linearGradient id="sahulat-grad" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="44" y2="44">
          <stop offset="0" stopColor="#f97316" />
          <stop offset="0.55" stopColor="#f43f5e" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#sahulat-grad)" />
      <motion.path
        d="M13 25 L24 15 L35 25 V33 a2 2 0 0 1 -2 2 H15 a2 2 0 0 1 -2 -2 Z"
        stroke="#ffffff" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" {...anim}
      />
      <motion.path
        d="M19.5 27.5 L23 31 L29.5 24"
        stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...anim}
      />
    </svg>
  )
}

export default function Logo({ size = 36, dark = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className={`text-xl font-extrabold tracking-tight ${dark ? 'text-white' : 'text-stone-900'}`}>
        Sahulat
      </span>
    </div>
  )
}
