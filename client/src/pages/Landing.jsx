import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, BadgeCheck, Bell, Check, GraduationCap, Lock, Radio,
  Receipt, ShieldCheck, Sparkles, Stethoscope, Wallet, Wrench, Zap,
} from 'lucide-react'
import Logo from '../components/Logo'
import Reveal from '../components/Reveal'
import Counter from '../components/Counter'
import { useAuth, homePath } from '../context/AuthContext'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }
const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' } },
}

const SERVICES = [
  { icon: Wrench, name: 'Plumbing', desc: 'Leaks, taps, pipes fixed fast' },
  { icon: Zap, name: 'Electrician', desc: 'Wiring, fans, safe repairs' },
  { icon: Stethoscope, name: 'Health', desc: 'Book doctor appointments' },
  { icon: GraduationCap, name: 'Tutoring', desc: 'Home tutors, all subjects' },
  { icon: Receipt, name: 'Bills', desc: 'Pay everyday bills in one place' },
  { icon: Sparkles, name: 'Cleaning', desc: 'Deep clean for home and office' },
]

const STEPS = [
  { n: '01', title: 'Book', desc: 'Pick a service, area and price. Get a tracking number like SH-2026-0001.' },
  { n: '02', title: 'Provider accepts', desc: 'Verified providers get a live job alert and accept in one tap.' },
  { n: '03', title: 'Track live', desc: 'On the way, in progress, completed. Every change reaches you instantly.' },
  { n: '04', title: 'Pay and receipt', desc: 'Pay from your Sahulat Wallet and get a receipt for every booking.' },
]

const FEATURES = [
  { icon: Radio, title: 'Real-time tracking', desc: 'Secure sockets push every status change to your screen the moment it happens.' },
  { icon: Wallet, title: 'Retry-safe wallet', desc: 'Idempotent payments mean a slow network never charges you twice.' },
  { icon: BadgeCheck, title: 'Verified providers', desc: 'Providers upload documents and admins verify them. Look for the badge.' },
  { icon: Lock, title: 'Secure by design', desc: 'JWT login and role checks on every protected API route, on the server.' },
]

const ROLES = [
  { icon: Sparkles, title: 'Customer', points: ['Book home and health services', 'Track status live', 'Pay from wallet, get receipt'] },
  { icon: Wrench, title: 'Provider', points: ['Apply with documents', 'Get new-job alerts', 'Update job status step by step'] },
  { icon: ShieldCheck, title: 'Admin', points: ['Verify or reject providers', 'See bookings by status and area', 'Track simulated revenue'] },
]

const FLOW = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed']
const TOASTS = [
  'New job alert sent to providers',
  'Provider accepted your booking',
  'Your provider is on the way',
  'Work is in progress',
  'Completed. Receipt is ready',
]

// Hero ke right side ka animated "live booking" card
function LiveCard() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % FLOW.length), 1900)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="relative w-full max-w-sm mx-auto">
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl shadow-orange-950/60"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-orange-200/70">Tracking no.</p>
            <p className="font-bold text-white tracking-wide">SH-2026-0001</p>
          </div>
          <span className="flex items-center gap-1 text-xs bg-emerald-400/15 text-emerald-300 px-2.5 py-1 rounded-full">
            <BadgeCheck size={14} /> Verified
          </span>
        </div>
        <p className="mt-4 text-sm text-stone-200">Plumber · Tap repair · Gulshan</p>

        <ul className="mt-5 space-y-3">
          {FLOW.map((s, idx) => {
            const done = idx <= i
            return (
              <li key={s} className="flex items-center gap-3">
                <motion.span
                  animate={{
                    scale: idx === i ? [1, 1.3, 1] : 1,
                    backgroundColor: done ? '#fb923c' : 'rgba(255,255,255,0.14)',
                  }}
                  transition={{ duration: 0.5 }}
                  className="grid place-items-center w-6 h-6 rounded-full"
                >
                  {done && <Check size={14} className="text-white" />}
                </motion.span>
                <span className={`text-sm transition-colors ${done ? 'text-white' : 'text-white/40'}`}>{s}</span>
                {idx === i && (
                  <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300">
                    LIVE
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35 }}
          className="absolute -top-5 -right-2 sm:-right-8 flex items-center gap-2 bg-white text-stone-800 text-xs font-semibold rounded-xl px-3 py-2 shadow-xl"
        >
          <Bell size={14} className="text-orange-600" /> {TOASTS[i]}
        </motion.div>
      </AnimatePresence>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        className="absolute -bottom-5 -left-2 sm:-left-8 flex items-center gap-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold rounded-xl px-3 py-2 shadow-xl"
      >
        <Wallet size={14} /> Wallet · PKR 5,000
      </motion.div>
    </div>
  )
}

export default function Landing() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="bg-stone-950 text-white overflow-x-hidden">
      {/* NAV */}
      <motion.header
        initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
        className={`fixed top-0 inset-x-0 z-40 transition-all ${
          scrolled ? 'bg-stone-950/80 backdrop-blur-xl border-b border-white/10' : ''
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <Logo dark />
          <nav className="hidden md:flex items-center gap-8 text-sm text-stone-300">
            <a href="#services" className="hover:text-white transition">Services</a>
            <a href="#how" className="hover:text-white transition">How it works</a>
            <a href="#features" className="hover:text-white transition">Features</a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to={homePath(user.role)} className="btn-primary px-5 py-2 text-sm">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block text-sm text-stone-300 hover:text-white">Login</Link>
                <Link to="/login" className="btn-primary px-5 py-2 text-sm">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </motion.header>

      {/* HERO */}
      <section className="relative pt-36 pb-28 px-5">
        <div className="absolute inset-0 bg-grid" />
        <motion.div
          className="absolute top-10 -left-24 w-[26rem] h-[26rem] rounded-full bg-orange-600/35 blur-3xl"
          animate={{ x: [0, 70, 0], y: [0, 50, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-40 right-0 w-96 h-96 rounded-full bg-pink-600/25 blur-3xl"
          animate={{ x: [0, -60, 0], y: [0, 40, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.span variants={item}
              className="inline-flex items-center gap-2 text-xs font-semibold bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-orange-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Your everyday services super app
            </motion.span>
            <motion.h1 variants={item} className="mt-6 text-5xl sm:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Everyday services,{' '}
              <span className="gradient-text animate-shimmer">booked in a tap.</span>
            </motion.h1>
            <motion.p variants={item} className="mt-6 text-lg text-stone-300 max-w-lg">
              Home services, health appointments and more. Track every step live and pay securely from your Sahulat Wallet.
            </motion.p>
            <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
              <Link to="/login" className="btn-primary group inline-flex items-center gap-2 px-7 py-3.5 text-base">
                Get Started
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#how"
                className="px-7 py-3.5 rounded-xl border border-white/15 text-stone-200 hover:bg-white/5 transition font-semibold">
                See how it works
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: 'easeOut' }}
          >
            <LiveCard />
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="px-5">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { to: 6, suffix: '', label: 'Live booking stages' },
            { to: 3, suffix: '', label: 'Role-based portals' },
            { to: 100, suffix: '%', label: 'Server-side access checks' },
            { to: 1, suffix: '', label: 'Wallet for every payment' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.1}>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                <p className="text-4xl font-extrabold gradient-text"><Counter to={s.to} suffix={s.suffix} /></p>
                <p className="text-sm text-stone-400 mt-1">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="px-5 py-28">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-orange-300 font-semibold text-sm tracking-widest uppercase">Services</p>
            <h2 className="mt-3 text-4xl font-extrabold">Everything your home needs</h2>
          </Reveal>
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((s, i) => (
              <Reveal key={s.name} delay={i * 0.08}>
                <motion.div whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 300 }}
                  className="group h-full bg-white/5 border border-white/10 hover:border-orange-400/50 hover:bg-white/[0.08] rounded-2xl p-6 transition-colors">
                  <span className="grid place-items-center w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 shadow-lg shadow-orange-900/50 group-hover:rotate-6 transition-transform">
                    <s.icon size={22} />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{s.name}</h3>
                  <p className="mt-1 text-sm text-stone-400">{s.desc}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="px-5 py-24 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-orange-300 font-semibold text-sm tracking-widest uppercase">How it works</p>
            <h2 className="mt-3 text-4xl font-extrabold">From request to receipt</h2>
          </Reveal>
          <div className="mt-14 grid md:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.12}>
                <div className="relative h-full">
                  <p className="text-6xl font-extrabold text-white/[0.07]">{s.n}</p>
                  <h3 className="-mt-4 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm text-stone-400">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-5 py-28">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-orange-300 font-semibold text-sm tracking-widest uppercase">Features</p>
            <h2 className="mt-3 text-4xl font-extrabold">Built to be trusted</h2>
          </Reveal>
          <div className="mt-14 grid sm:grid-cols-2 gap-5">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.1}>
                <div className="flex gap-4 bg-white/5 border border-white/10 rounded-2xl p-6 h-full">
                  <span className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-orange-500/15 text-orange-300">
                    <f.icon size={22} />
                  </span>
                  <div>
                    <h3 className="font-bold text-lg">{f.title}</h3>
                    <p className="mt-1 text-sm text-stone-400">{f.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ROLES */}
      <section className="px-5 pb-28">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5">
          {ROLES.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.12}>
              <motion.div whileHover={{ y: -6 }}
                className="h-full bg-gradient-to-b from-white/10 to-white/[0.03] border border-white/10 rounded-2xl p-7">
                <r.icon className="text-pink-300" size={26} />
                <h3 className="mt-4 text-xl font-bold">{r.title}</h3>
                <ul className="mt-4 space-y-2">
                  {r.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-stone-300">
                      <Check size={16} className="mt-0.5 text-emerald-400 shrink-0" /> {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24">
        <Reveal>
          <div className="relative max-w-5xl mx-auto overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-rose-600 to-pink-600 p-12 text-center">
            <motion.div
              className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/20 blur-3xl"
              animate={{ x: [0, 80, 0], y: [0, 30, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <h2 className="relative text-4xl font-extrabold">Ready to try Sahulat?</h2>
            <p className="relative mt-3 text-orange-100">Login with a demo account and book your first service.</p>
            <Link to="/login"
              className="relative mt-8 inline-flex items-center gap-2 bg-white text-orange-700 font-bold px-8 py-3.5 rounded-xl hover:scale-105 transition-transform">
              Get Started <ArrowRight size={18} />
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/10 py-8 px-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-stone-500">
          <Logo dark size={28} />
          <p>Built for FemHack 2026 · MERN + Socket.IO</p>
        </div>
      </footer>
    </div>
  )
}
