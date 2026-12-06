import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { KeyRound, Lock, Mail, ShieldCheck, User, Wrench } from 'lucide-react'
import { useAuth, homePath } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

const ROLES = [
  { value: 'customer', label: 'Customer', icon: User },
  { value: 'provider', label: 'Provider', icon: Wrench },
  { value: 'admin', label: 'Admin', icon: ShieldCheck },
]

export default function Register() {
  const { user, registerUser } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const { register, handleSubmit, watch, setValue, formState: { isSubmitting } } = useForm({
    defaultValues: { role: 'customer' },
  })
  const role = watch('role')

  if (user) return <Navigate to={homePath(user.role)} replace />

  const onSubmit = async (data) => {
    setError('')
    try {
      const u = await registerUser(data)
      navigate(homePath(u.role))
    } catch (err) {
      if (!err.response) setError('Server se connect nahi ho raha. Backend (port 5000) chal raha hai?')
      else setError(err.response.data?.message || 'Registration failed')
    }
  }

  return (
    <AuthLayout title="Create account" subtitle="Apna role chuno aur shuru karo.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <p className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">{error}</p>}
        <input type="hidden" {...register('role')} />
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button type="button" key={r.value} onClick={() => setValue('role', r.value)}
              className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-sm font-semibold transition ${
                role === r.value
                  ? 'border-orange-500 bg-orange-50 text-orange-700 ring-4 ring-orange-500/10'
                  : 'border-stone-200 bg-white text-stone-500 hover:border-stone-300'
              }`}>
              <r.icon size={20} /> {r.label}
            </button>
          ))}
        </div>
        <Field icon={User} placeholder="Full name" {...register('name', { required: true })} />
        <Field icon={Mail} type="email" placeholder="Email" {...register('email', { required: true })} />
        <Field icon={Lock} type="password" placeholder="Password (min 6)"
          {...register('password', { required: true, minLength: 6 })} />
        {role === 'admin' && (
          <Field icon={KeyRound} placeholder="Admin invite code" {...register('inviteCode', { required: true })} />
        )}
        <button disabled={isSubmitting} className="btn-primary w-full py-3">
          {isSubmitting ? 'Creating...' : 'Create account'}
        </button>
        <p className="text-sm text-center text-stone-600 pt-2">
          Pehle se account hai? <Link to="/login" className="text-orange-600 font-semibold">Login</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
