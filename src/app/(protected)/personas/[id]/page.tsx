'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, FilePlus, FileText, MessageCircle, Phone, Mail, CreditCard, AlertTriangle, Clock } from 'lucide-react'
import type { Persona, Poliza } from '@/types'

const GRADIENTS = [
  ['#6366F1', '#8B5CF6'], ['#3B82F6', '#6366F1'], ['#10B981', '#3B82F6'],
  ['#F59E0B', '#EF4444'], ['#EC4899', '#8B5CF6'],
]

export default function PersonaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()
  const [persona, setPersona] = useState<Persona | null>(null)
  const [polizas, setPolizas] = useState<Poliza[]>([])
  const [loading, setLoading] = useState(true)
  const [personaIndex, setPersonaIndex] = useState(0)

  useEffect(() => {
    async function load() {
      const [{ data: p }, { data: pol }, { data: all }] = await Promise.all([
        supabase.from('personas').select('*').eq('id', id).single(),
        supabase.from('polizas').select('*').eq('persona_id', id).order('created_at', { ascending: false }),
        supabase.from('personas').select('id').order('created_at'),
      ])
      setPersona(p)
      setPolizas(pol ?? [])
      setPersonaIndex((all ?? []).findIndex((r: { id: string }) => r.id === id))
      setLoading(false)
    }
    load()
  }, [id])

  function pdfUrl(pol: Poliza) {
    if (pol.access_token) return `/api/pdf/${pol.access_token}`
    if (pol.archivo_url) return pol.archivo_url
    return null
  }

  function whatsappUrl(pol: Poliza) {
    if (!persona?.telefono) return null
    const phone = persona.telefono.replace(/\D/g, '')
    const pdf = pol.access_token ? `${window.location.origin}/api/pdf/${pol.access_token}` : pol.archivo_url
    const msg = `Hola ${persona.nombre}, te compartimos tu póliza${pol.numero_poliza ? ` N° ${pol.numero_poliza}` : ''}${pdf ? `:\n${pdf}` : ''}`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  function isExpired(f: string | null) { return f ? new Date(f + 'T00:00:00') < new Date() : false }
  function isExpiringSoon(f: string | null) {
    if (!f) return false
    const d = Math.ceil((new Date(f + 'T00:00:00').getTime() - Date.now()) / 86400000)
    return d >= 0 && d <= 30
  }
  function fmtDate(f: string) {
    return new Date(f + 'T00:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  if (loading) return <div className="py-20 text-center text-sm" style={{ color: 'var(--t3)' }}>Cargando...</div>
  if (!persona) return <div className="py-20 text-center text-sm" style={{ color: 'var(--t3)' }}>Persona no encontrada</div>

  const [c1, c2] = GRADIENTS[personaIndex % GRADIENTS.length]
  const vencidas = polizas.filter(p => isExpired(p.fecha_vencimiento)).length
  const proximas = polizas.filter(p => !isExpired(p.fecha_vencimiento) && isExpiringSoon(p.fecha_vencimiento)).length

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm transition-opacity hover:opacity-70" style={{ color: 'var(--t3)' }}>
        <ArrowLeft className="w-3.5 h-3.5" /> Personas
      </button>

      {/* Hero card */}
      <div className="rounded-xl p-5" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold text-white shrink-0" style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}>
              {persona.nombre[0]}{persona.apellido[0]}
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--t1)' }}>{persona.nombre} {persona.apellido}</h1>
              <div className="flex flex-wrap items-center gap-4 mt-1.5">
                {persona.dni && (
                  <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--t3)' }}>
                    <CreditCard className="w-3 h-3" /> {persona.dni}
                  </span>
                )}
                {persona.telefono && (
                  <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--t3)' }}>
                    <Phone className="w-3 h-3" /> {persona.telefono}
                  </span>
                )}
                {persona.email && (
                  <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--t3)' }}>
                    <Mail className="w-3 h-3" /> {persona.email}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Link
            href={`/polizas/nueva?persona=${id}`}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-white shrink-0 transition-all"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = '0.85')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = '1')}
          >
            <FilePlus className="w-3.5 h-3.5" />
            Nueva póliza
          </Link>
        </div>

        {/* Stats bar */}
        {polizas.length > 0 && (
          <div className="flex items-center gap-6 mt-4 pt-4" style={{ borderTop: '1px solid var(--b0)' }}>
            <div>
              <p className="text-2xl font-bold tabular-nums" style={{ color: 'var(--t1)' }}>{polizas.length}</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>pólizas</p>
            </div>
            {vencidas > 0 && (
              <div>
                <p className="text-2xl font-bold tabular-nums" style={{ color: 'var(--danger)' }}>{vencidas}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>vencidas</p>
              </div>
            )}
            {proximas > 0 && (
              <div>
                <p className="text-2xl font-bold tabular-nums" style={{ color: 'var(--warning)' }}>{proximas}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>por vencer</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Polizas */}
      <div>
        <p className="text-[11px] font-semibold tracking-widest uppercase mb-3" style={{ color: 'var(--t3)' }}>
          Pólizas ({polizas.length})
        </p>

        {polizas.length === 0 ? (
          <div className="py-16 text-center rounded-xl" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
            <p className="text-sm" style={{ color: 'var(--t2)' }}>Sin pólizas cargadas</p>
            <Link href={`/polizas/nueva?persona=${id}`} className="inline-flex items-center gap-1.5 text-xs font-medium mt-3 transition-opacity hover:opacity-70" style={{ color: 'var(--accent-fg)' }}>
              Cargar primera póliza
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {polizas.map((pol) => {
              const expired = isExpired(pol.fecha_vencimiento)
              const soon = !expired && isExpiringSoon(pol.fecha_vencimiento)
              const pdf = pdfUrl(pol)
              const wa = whatsappUrl(pol)

              return (
                <div
                  key={pol.id}
                  className="rounded-xl p-4 transition-all"
                  style={{
                    background: 'var(--s1)',
                    border: `1px solid ${expired ? 'rgba(239,68,68,0.2)' : soon ? 'rgba(234,179,8,0.2)' : 'var(--b0)'}`,
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'var(--s2)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'var(--s1)')}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Icon */}
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: expired ? 'var(--danger-bg)' : soon ? 'var(--warning-bg)' : 'var(--accent-bg)' }}>
                        <FileText className="w-4 h-4" style={{ color: expired ? 'var(--danger)' : soon ? 'var(--warning)' : 'var(--accent-fg)' }} />
                      </div>

                      {/* Info */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium" style={{ color: 'var(--t1)' }}>
                            {pol.numero_poliza ? `N° ${pol.numero_poliza}` : 'Sin número'}
                          </span>
                          {expired && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
                              <AlertTriangle className="w-3 h-3" /> Vencida
                            </span>
                          )}
                          {soon && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
                              <Clock className="w-3 h-3" /> Vence pronto
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          {pol.descripcion && <span className="text-xs truncate" style={{ color: 'var(--t3)' }}>{pol.descripcion}</span>}
                          {pol.fecha_vencimiento && (
                            <span className="text-xs shrink-0" style={{ color: expired ? 'var(--danger)' : soon ? 'var(--warning)' : 'var(--t3)' }}>
                              {expired ? '⚠ ' : ''}Vence {fmtDate(pol.fecha_vencimiento)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {pdf && (
                        <a
                          href={pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                          style={{ background: 'var(--s3)', border: '1px solid var(--b1)', color: 'var(--t2)' }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--t1)' }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--t2)' }}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          PDF
                        </a>
                      )}
                      {wa && (
                        <a
                          href={wa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all"
                          style={{ background: '#16a34a' }}
                          onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = '0.85')}
                          onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = '1')}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Enviar
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
