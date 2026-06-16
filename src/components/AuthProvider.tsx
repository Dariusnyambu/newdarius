'use client'
import { createContext, useContext, useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthContextValue {
  user: User | null
  loading: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  configured: false,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
})

function SetupScreen() {
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">⚙️</div>
          <h1 className="font-playfair font-black text-2xl text-white mb-2">
            Setup Required
          </h1>
          <p className="text-white/40 text-sm">Connect Supabase to activate your AI Life OS</p>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-gold text-black text-xs font-bold flex items-center justify-center">1</span>
              <span className="text-sm font-semibold text-white">Create a Supabase project</span>
            </div>
            <a href="https://supabase.com" target="_blank" rel="noopener noreferrer"
              className="block text-xs text-gold underline ml-8">→ supabase.com → New Project → Africa (South Africa)</a>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-gold text-black text-xs font-bold flex items-center justify-center">2</span>
              <span className="text-sm font-semibold text-white">Run the schema</span>
            </div>
            <p className="text-xs text-white/40 ml-8">SQL Editor → New Query → paste <code className="text-gold">supabase/schema.sql</code> → Run</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-gold text-black text-xs font-bold flex items-center justify-center">3</span>
              <span className="text-sm font-semibold text-white">Create <code className="text-gold">.env.local</code> in project root</span>
            </div>
            <div className="ml-8 bg-dark-muted border border-dark-border rounded-xl p-4 font-mono text-xs text-green-400 leading-relaxed">
              NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co<br />
              NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
            </div>
            <p className="text-[10px] text-white/25 ml-8 mt-2">
              Get keys from: Supabase dashboard → Settings → API
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full bg-gold text-black text-xs font-bold flex items-center justify-center">4</span>
              <span className="text-sm font-semibold text-white">Restart the dev server</span>
            </div>
            <div className="ml-8 bg-dark-muted border border-dark-border rounded-xl p-3 font-mono text-xs text-white/60">
              npm run dev
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-white/20 mt-5">
          See <code>SUPABASE_SETUP.md</code> for the full guide
        </p>
      </div>
    </div>
  )
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function signIn(email: string, password: string) {
    if (!isSupabaseConfigured) return { error: 'Supabase not configured' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message || null }
  }

  async function signUp(email: string, password: string, name: string) {
    if (!isSupabaseConfigured) return { error: 'Supabase not configured' }
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { name } },
    })
    return { error: error?.message || null }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  // Show setup screen if Supabase not configured
  if (!isSupabaseConfigured) return <SetupScreen />

  return (
    <AuthContext.Provider value={{ user, loading, configured: isSupabaseConfigured, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
