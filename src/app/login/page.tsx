'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError('Credenciales incorrectas'); setLoading(false) }
    else { router.push('/dashboard'); router.refresh() }
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--s0)' }}>
      {/* Left panel — brand */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] shrink-0 p-10 relative overflow-hidden" style={{ background: 'var(--s1)', borderRight: '1px solid var(--b0)' }}>
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(var(--b2) 1px, transparent 1px), linear-gradient(90deg, var(--b2) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-semibold text-sm tracking-tight" style={{ color: 'var(--t1)' }}>Pólizas</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase mb-6" style={{ color: 'var(--accent-fg)' }}>Gestión de seguros</p>
            <h2 className="text-3xl font-bold leading-tight tracking-tight" style={{ color: 'var(--t1)' }}>
              Todo lo que<br />necesitás en<br />un solo lugar.
            </h2>
            <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--t2)' }}>
              Administrá pólizas, personas y documentos. Compartí al instante por WhatsApp.
            </p>
          </div>

          <div className="space-y-3">
            {['Carga de PDFs segura', 'Búsqueda instantánea', 'Compartir por WhatsApp'].map((f) => (
              <div key={f} className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent)' }} />
                <span className="text-sm" style={{ color: 'var(--t2)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-xs" style={{ color: 'var(--t3)' }}>© 2025 Gestión de Pólizas</p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-semibold text-sm" style={{ color: 'var(--t1)' }}>Pólizas</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--t1)' }}>Bienvenido</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--t2)' }}>Ingresá tus credenciales para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: 'var(--t2)' }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                placeholder="tu@email.com"
                className="w-full px-3.5 py-2.5 rounded-lg text-sm transition-all outline-none"
                style={{ background: 'var(--s2)', border: '1px solid var(--b1)', color: 'var(--t1)' }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--b1)')}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: 'var(--t2)' }}>Contraseña</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg text-sm transition-all outline-none"
                  style={{ background: 'var(--s2)', border: '1px solid var(--b1)', color: 'var(--t1)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--b1)')}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors hover:opacity-100 opacity-50">
                  {showPass ? <EyeOff className="w-4 h-4" style={{ color: 'var(--t2)' }} /> : <Eye className="w-4 h-4" style={{ color: 'var(--t2)' }} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs px-3.5 py-2.5 rounded-lg" style={{ background: 'var(--danger-bg)', color: '#FCA5A5', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-60 mt-2"
              style={{ background: 'var(--accent)' }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget.style.opacity = '0.9') }}
              onMouseLeave={(e) => { (e.currentTarget.style.opacity = '1') }}
            >
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
