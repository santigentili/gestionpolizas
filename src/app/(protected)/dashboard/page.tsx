'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Search, Users, FilePlus, ArrowRight, ChevronRight } from 'lucide-react'
import type { Persona } from '@/types'

const AVATAR_GRADIENTS = [
  ['#6366F1', '#8B5CF6'],
  ['#3B82F6', '#6366F1'],
  ['#10B981', '#3B82F6'],
  ['#F59E0B', '#EF4444'],
  ['#EC4899', '#8B5CF6'],
]

export default function DashboardPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Persona[]>([])
  const [searching, setSearching] = useState(false)
  const [total, setTotal] = useState(0)
  const supabase = createClient()

  useEffect(() => {
    supabase.from('personas').select('*', { count: 'exact', head: true }).then(({ count }) => setTotal(count ?? 0))
  }, [])

  const search = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return }
    setSearching(true)
    const { data } = await supabase.from('personas').select('*')
      .or(`nombre.ilike.%${q}%,apellido.ilike.%${q}%,dni.ilike.%${q}%`).limit(20)
    setResults(data ?? [])
    setSearching(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => search(query), 280)
    return () => clearTimeout(t)
  }, [query, search])

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--t1)' }}>Inicio</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--t3)' }}>
          {total} {total === 1 ? 'persona registrada' : 'personas registradas'}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: 'var(--t3)' }} />
        {searching && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, apellido o DNI..."
          autoFocus
          className="w-full pl-11 pr-12 py-3 rounded-xl text-sm outline-none transition-all"
          style={{ background: 'var(--s2)', border: '1px solid var(--b1)', color: 'var(--t1)' }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--b1)')}
        />
      </div>

      {/* Search results */}
      {query.trim() && (
        <div>
          {results.length === 0 && !searching ? (
            <div className="py-12 text-center rounded-xl" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
              <p className="text-sm" style={{ color: 'var(--t2)' }}>Sin resultados para <span className="font-medium" style={{ color: 'var(--t1)' }}>&quot;{query}&quot;</span></p>
              <Link href="/personas/nueva" className="inline-flex items-center gap-1.5 text-xs font-medium mt-3 transition-colors hover:opacity-80" style={{ color: 'var(--accent-fg)' }}>
                Crear persona nueva <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ) : (
            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
              {results.map((p, i) => {
                const [c1, c2] = AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]
                return (
                  <Link
                    key={p.id}
                    href={`/personas/${p.id}`}
                    className="flex items-center justify-between px-4 py-3.5 transition-all group"
                    style={{ borderTop: i > 0 ? '1px solid var(--b0)' : 'none' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--s2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0" style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}>
                        {p.nombre[0]}{p.apellido[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium transition-colors" style={{ color: 'var(--t1)' }}>{p.nombre} {p.apellido}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          {p.dni && <span className="text-xs" style={{ color: 'var(--t3)' }}>DNI {p.dni}</span>}
                          {p.telefono && <span className="text-xs" style={{ color: 'var(--t3)' }}>{p.telefono}</span>}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" style={{ color: 'var(--t3)' }} />
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Quick actions (when no search) */}
      {!query && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { href: '/personas/nueva', icon: Users, label: 'Nueva Persona', desc: 'Registrar una persona', accent: '#6366F1' },
            { href: '/polizas/nueva', icon: FilePlus, label: 'Nueva Póliza', desc: 'Subir un PDF', accent: '#8B5CF6' },
            { href: '/personas', icon: Search, label: 'Ver Personas', desc: 'Lista completa', accent: '#10B981' },
          ].map(({ href, icon: Icon, label, desc, accent }) => (
            <Link
              key={href}
              href={href}
              className="group p-4 rounded-xl transition-all"
              style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = accent + '40'; (e.currentTarget as HTMLAnchorElement).style.background = 'var(--s2)' }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--b0)'; (e.currentTarget as HTMLAnchorElement).style.background = 'var(--s1)' }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: accent + '18' }}>
                <Icon className="w-4 h-4" style={{ color: accent }} />
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--t1)' }}>{label}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>{desc}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
