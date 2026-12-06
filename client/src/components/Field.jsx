import { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// Icon wala input, password par show/hide button
const Field = forwardRef(function Field({ icon: Icon, type = 'text', ...props }, ref) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <div className="relative">
      {Icon && <Icon size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />}
      <input
        ref={ref}
        type={isPassword && show ? 'text' : type}
        {...props}
        className="w-full bg-white border border-stone-200 rounded-xl py-3 pl-11 pr-11 text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  )
})

export default Field
