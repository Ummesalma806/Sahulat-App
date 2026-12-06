import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { useAuth, homePath } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'

const DEMO = [
  { label: 'Customer', email: 'customer@sahulat.com' },
  { label: 'Provider', email: 'provider@sahulat.com' },
  { label: 'Admin', email: 'admin@sahulat.com' },
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm()

  if (user) return <Navigate to={homePath(user.role)} replace />

  const onSubmit = async ({ email, password }) => {
    setError('')
    try {
      const u = await login(email, password)
      navigate(homePath(u.role))
    } catch (err) {
      if (!err.response) setError('Server se connect nahi ho raha. Backend (port 5000) chal raha hai?')
      else setError(err.response.data?.message || 'Login failed')
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Login karke apni bookings dekho.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <p className="bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">{error}</p>}
        <Field icon={Mail} type="email" placeholder="Email" {...register('email', { required: true })} />
        <Field icon={Lock} type="password" placeholder="Password" {...register('password', { required: true })} />
        <button disabled={isSubmitting} className="btn-primary w-full py-3">
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
        <div className="text-xs text-stone-500 pt-1">
          Demo accounts (password 123456):
          <div className="flex gap-2 mt-2">
            {DEMO.map((d) => (
              <button type="button" key={d.label}
                onClick={() => { setValue('email', d.email); setValue('password', '123456') }}
                className="border border-stone-200 bg-white rounded-lg px-3 py-1.5 hover:border-orange-400 hover:text-orange-600 transition">
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm text-center text-stone-600 pt-2">
          Account nahi hai? <Link to="/register" className="text-orange-600 font-semibold">Register</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
