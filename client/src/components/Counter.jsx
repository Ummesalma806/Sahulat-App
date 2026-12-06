import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'

// Number 0 se target tak ginta hai jab screen par aata hai
export default function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [val, setVal] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, to, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => setVal(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, to])

  return <span ref={ref}>{val}{suffix}</span>
}
