'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Search, UserPlus, ChevronRight } from 'lucide-react'
import type { Persona } from '@/types'

const GRADIENTS = [
  ['#6366F1', '#8B5CF6'], ['#3B82F6', '#6366F1'], ['#10B981', '#3B82F6'],
  ['#F59E0B', '#EF4444'], ['#EC4899', '#8B5CF6'], ['#14B8A6', '#3B82F6'],
]

export default function PersonasPage() {
  const [personas, setPersonas] = useState<Persona[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      setLoading(true)
      let q = supabase.from('personas').select('*').order('apellido')
      if (query.trim()) q = q.or(`nombre.ilike.%${query}%,apellido.ilike.%${query}%,dni.ilike.%${query}%`)
      const { data } = await q
      setPersonas(data ?? [])
      setLoading(false)
    }
    const t = setTimeout(load, 280)
    return () => clearTimeout(t)
  }, [query])

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--t1)' }}>Personas</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--t3)' }}>
            {loading ? '...' : `${personas.length} ${personas.length === 1 ? 'persona' : 'personas'}`}
          </p>
        </div>
        <Link
          href="/personas/nueva"
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-white transition-all"
          style={{ background: 'var(--accent)' }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = '0.85')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = '1')}
        >
          <UserPlus className="w-4 h-4" />
          Nueva
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--t3)' }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all"
          style={{ background: 'var(--s2)', border: '1px solid var(--b1)', color: 'var(--t1)' }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--b1)')}
        />
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm" style={{ color: 'var(--t3)' }}>Cargando...</div>
      ) : personas.length === 0 ? (
        <div className="py-16 text-center rounded-xl" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
          <p className="text-sm" style={{ color: 'var(--t2)' }}>No hay personas registradas</p>
          <Link href="/personas/nueva" className="inline-flex items-center gap-1.5 text-xs font-medium mt-3 transition-opacity hover:opacity-70" style={{ color: 'var(--accent-fg)' }}>
            Crear primera persona
          </Link>
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
          {/* Table header */}
          <div className="grid grid-cols-[1fr_120px_160px_auto] gap-4 px-4 py-2.5 text-[11px] font-semibold tracking-widest uppercase" style={{ color: 'var(--t3)', borderBottom: '1px solid var(--b0)' }}>
            <span>Nombre</span>
            <span>DNI</span>
            <span>Teléfono</span>
            <span />
          </div>
          {personas.map((p, i) => {
            const [c1, c2] = GRADIENTS[i % GRADIENTS.length]
            return (
              <Link
                key={p.id}
                href={`/personas/${p.id}`}
                className="grid grid-cols-[1fr_120px_160px_auto] gap-4 items-center px-4 py-3.5 transition-all group"
                style={{ borderTop: i > 0 ? '1px solid var(--b0)' : 'none' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--s2)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0" style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}>
                    {p.nombre[0]}{p.apellido[0]}
                  </div>
                  <span className="text-sm font-medium truncate transition-colors group-hover:text-indigo-300" style={{ color: 'var(--t1)' }}>
                    {p.apellido}, {p.nombre}
                  </span>
                </div>
                <span className="text-sm" style={{ color: 'var(--t3)' }}>{p.dni || '—'}</span>
                <span className="text-sm truncate" style={{ color: 'var(--t3)' }}>{p.telefono || '—'}</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" style={{ color: 'var(--t3)' }} />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
