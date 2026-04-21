import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/helpers'
import toast from 'react-hot-toast'
import { FiMail, FiLock, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ink-950 flex font-sans">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-ink-900 border-r border-ink-800 p-14 relative overflow-hidden rounded-r-3xl shadow-xl">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, #22c55e 0%, transparent 60%), radial-gradient(circle at 80% 20%, #3b82f6 0%, transparent 50%)' }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-civic-500 rounded-xl flex items-center justify-center shadow-lg">
              <FiAlertCircle className="text-white" size={22} />
            </div>
            <span className="font-display font-bold text-2xl text-ink-50 tracking-tight">CivicReport</span>
          </div>
          <h1 className="font-display font-bold text-5xl text-ink-50 leading-tight mb-6 tracking-tight">
            Your city,<br />your voice.
          </h1>
          <p className="text-ink-400 text-lg font-body leading-relaxed max-w-md">
            Report civic issues, track resolutions, and help build a better community — together.
          </p>
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[['10k+', 'Issues Reported'], ['85%', 'Resolution Rate'], ['50+', 'Cities Active']].map(([n, l]) => (
            <div key={l} className="bg-ink-800/60 border border-ink-700 rounded-2xl p-4">
              <div className="font-display font-bold text-2xl text-civic-400 mb-1">{n}</div>
              <div className="text-ink-500 text-xs font-body">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-slide-up bg-ink-900/80 border border-ink-800 rounded-2xl shadow-lg p-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-civic-500 rounded-xl flex items-center justify-center shadow-lg">
              <FiAlertCircle className="text-white" size={20} />
            </div>
            <span className="font-display font-bold text-xl text-ink-50 tracking-tight">CivicReport</span>
          </div>

          <h2 className="font-display font-bold text-3xl text-ink-50 mb-2 tracking-tight">Sign in</h2>
          <p className="text-ink-400 font-body text-base mb-8">
            Don't have an account?{' '}
            <Link to="/signup" className="text-civic-400 hover:text-civic-300 font-semibold transition-colors">
              Create one
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label mb-2 block">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" size={16} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label mb-2 block">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" size={16} />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-10 pr-10"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-ink-800/50 border border-ink-700 rounded-xl">
            <p className="text-ink-500 text-xs font-body">
              <span className="text-ink-400 font-semibold">💡 First user</span> to register automatically becomes admin.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
