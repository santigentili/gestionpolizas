'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft } from 'lucide-react'

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--t2)' }}>{label}</label>
      {children}
      {hint && <p className="text-xs mt-1" style={{ color: 'var(--t3)' }}>{hint}</p>}
    </div>
  )
}

export default function NuevaPersonaPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ nombre: '', apellido: '', dni: '', telefono: '', email: '' })

  const inputStyle = {
    background: 'var(--s2)', border: '1px solid var(--b1)',
    color: 'var(--t1)', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none', transition: 'border-color 0.15s',
  }

  function inp(field: keyof typeof form) {
    return {
      value: form[field],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [field]: e.target.value })),
      style: inputStyle,
      onFocus: (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--accent)'),
      onBlur: (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = 'var(--b1)'),
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const { data, error } = await supabase.from('personas')
      .insert([{ nombre: form.nombre.trim(), apellido: form.apellido.trim(), dni: form.dni.trim() || null, telefono: form.telefono.trim() || null, email: form.email.trim() || null }])
      .select().single()
    if (error) { setError(error.message); setLoading(false) }
    else router.push(`/personas/${data.id}`)
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm mb-5 transition-opacity hover:opacity-70" style={{ color: 'var(--t3)' }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Volver
        </button>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--t1)' }}>Nueva Persona</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--t3)' }}>Completá los datos de la persona</p>
      </div>

      <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nombre *">
              <input {...inp('nombre')} type="text" placeholder="Juan" required />
            </Field>
            <Field label="Apellido *">
              <input {...inp('apellido')} type="text" placeholder="García" required />
            </Field>
          </div>

          <Field label="DNI">
            <input {...inp('dni')} type="text" placeholder="12345678" />
          </Field>

          <Field label="Teléfono" hint="Con código de país para WhatsApp: +54911...">
            <input {...inp('telefono')} type="tel" placeholder="+5491122334455" />
          </Field>

          <Field label="Email">
            <input {...inp('email')} type="email" placeholder="juan@email.com" />
          </Field>

          {error && (
            <p className="text-xs px-3.5 py-2.5 rounded-lg" style={{ background: 'var(--danger-bg)', color: '#FCA5A5', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'var(--accent)' }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget.style.opacity = '0.85') }}
              onMouseLeave={(e) => { (e.currentTarget.style.opacity = '1') }}
            >
              {loading ? 'Guardando...' : 'Guardar persona'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
