'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { Eye, EyeOff, Brain } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { user, loading, signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // If already logged in, redirect
  useEffect(() => {
    if (!loading && user) router.replace('/dashboard')
  }, [user, loading, router])

  async function submit() {
    if (!form.email || !form.password) { setError('Please fill in all fields'); return }
    setError(null)
    setMessage(null)
    setSubmitting(true)

    const result = mode === 'login'
      ? await signIn(form.email, form.password)
      : await signUp(form.email, form.password, form.name || 'Darius')

    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    if (mode === 'signup') {
      setMessage('Account created! Check your email to confirm, then sign in.')
      setMode('login')
    } else {
      router.replace('/dashboard')
    }
  }

  if (loading) return null

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gold/10 border border-gold/20 mb-4">
            <Brain size={28} className="text-gold" />
          </div>
          <h1 className="font-playfair font-black text-3xl text-white">
            New <span className="text-gold">Darius</span>
          </h1>
          <p className="text-white/30 text-sm mt-2">AI Life Operating System</p>
        </div>

        {/* Card */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-8">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-dark-muted border border-dark-border rounded-xl mb-6">
            {(['login', 'signup'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(null); setMessage(null) }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === m ? 'bg-gold text-black' : 'text-white/40 hover:text-white'}`}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="text-xs text-white/40 mb-1.5 block">Your Name</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-gold/40"
                  placeholder="Darius"
                />
              </div>
            )}

            <div>
              <label className="text-xs text-white/40 mb-1.5 block">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-gold/40"
                placeholder="you@email.com"
              />
            </div>

            <div>
              <label className="text-xs text-white/40 mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') submit() }}
                  className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-3 pr-11 text-sm text-white outline-none focus:border-gold/40"
                  placeholder="••••••••"
                />
                <button
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                {error}
              </div>
            )}
            {message && (
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-xs text-green-400">
                {message}
              </div>
            )}

            <button
              onClick={submit}
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gold text-black font-bold text-sm hover:bg-gold-light transition-all disabled:opacity-50 mt-2"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-white/20 mt-6">
          Your personal transformation system. Stay disciplined.
        </p>
      </div>
    </div>
  )
}
