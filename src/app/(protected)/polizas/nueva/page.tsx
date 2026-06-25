'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Upload, FileText, Loader2 } from 'lucide-react'
import type { Persona } from '@/types'

function NuevaPolizaForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const [personas, setPersonas] = useState<Persona[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [form, setForm] = useState({
    persona_id: searchParams.get('persona') ?? '',
    numero_poliza: '',
    descripcion: '',
    fecha_vencimiento: '',
  })

  useEffect(() => {
    supabase.from('personas').select('*').order('apellido').then(({ data }) => setPersonas(data ?? []))
  }, [])

  function set(field: string, value: string) { setForm(p => ({ ...p, [field]: value })) }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped?.type === 'application/pdf') setFile(dropped)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.persona_id) { setError('Seleccioná una persona'); return }
    setLoading(true); setError('')

    let archivo_nombre: string | null = null
    let storage_path: string | null = null
    let access_token: string | null = null

    if (file) {
      const ext = file.name.split('.').pop()
      const shortId = Math.random().toString(36).slice(2, 9)
      const label = form.numero_poliza.trim().replace(/\s+/g, '-') || shortId
      const path = `${label}-${shortId}.${ext}`

      const { error: uploadError } = await supabase.storage.from('polizas').upload(path, file, { contentType: 'application/pdf' })
      if (uploadError) { setError('Error al subir PDF: ' + uploadError.message); setLoading(false); return }

      storage_path = path
      archivo_nombre = file.name
      access_token = crypto.randomUUID()
    }

    const { error: insertError } = await supabase.from('polizas').insert([{
      persona_id: form.persona_id,
      numero_poliza: form.numero_poliza.trim() || null,
      descripcion: form.descripcion.trim() || null,
      fecha_vencimiento: form.fecha_vencimiento || null,
      archivo_nombre, storage_path, access_token, archivo_url: null,
    }])

    if (insertError) { setError(insertError.message); setLoading(false) }
    else router.push(`/personas/${form.persona_id}`)
  }

  const inputStyle = {
    background: 'var(--s2)', border: '1px solid var(--b1)',
    color: 'var(--t1)', borderRadius: '8px',
    padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none', transition: 'border-color 0.15s',
  }
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => (e.target.style.borderColor = 'var(--accent)')
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => (e.target.style.borderColor = 'var(--b1)')

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-sm mb-5 transition-opacity hover:opacity-70" style={{ color: 'var(--t3)' }}>
          <ArrowLeft className="w-3.5 h-3.5" /> Volver
        </button>
        <h1 className="text-xl font-semibold tracking-tight" style={{ color: 'var(--t1)' }}>Nueva Póliza</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--t3)' }}>Completá los datos y subí el PDF</p>
      </div>

      <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--s1)', border: '1px solid var(--b0)' }}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Persona */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--t2)' }}>Persona *</label>
            <select
              value={form.persona_id}
              onChange={(e) => set('persona_id', e.target.value)}
              required
              style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}
              onFocus={onFocus}
              onBlur={onBlur}
            >
              <option value="">Seleccioná una persona...</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>{p.apellido}, {p.nombre}{p.dni ? ` — ${p.dni}` : ''}</option>
              ))}
            </select>
          </div>

          {/* Número + Descripción */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--t2)' }}>Número de póliza</label>
              <input type="text" value={form.numero_poliza} onChange={(e) => set('numero_poliza', e.target.value)} placeholder="POL-2024-001" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--t2)' }}>Vencimiento</label>
              <input type="date" value={form.fecha_vencimiento} onChange={(e) => set('fecha_vencimiento', e.target.value)} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--t2)' }}>Descripción</label>
            <input type="text" value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} placeholder="Seguro de vida, auto, hogar..." style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
          </div>

          {/* PDF Drop zone */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--t2)' }}>Archivo PDF</label>
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className="rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all select-none"
              style={{
                borderColor: file ? 'var(--accent)' : dragOver ? 'var(--accent)' : 'var(--b2)',
                background: file ? 'var(--accent-bg)' : dragOver ? 'var(--accent-bg)' : 'var(--s2)',
              }}
            >
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--accent-bg)' }}>
                    <FileText className="w-4.5 h-4.5" style={{ color: 'var(--accent-fg)' }} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium" style={{ color: 'var(--accent-fg)' }}>{file.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null) }} className="ml-auto text-xs transition-opacity hover:opacity-70" style={{ color: 'var(--t3)' }}>
                    Cambiar
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl mx-auto flex items-center justify-center" style={{ background: 'var(--s3)' }}>
                    <Upload className="w-5 h-5" style={{ color: 'var(--t3)' }} />
                  </div>
                  <p className="text-sm" style={{ color: 'var(--t2)' }}>
                    <span className="font-medium" style={{ color: 'var(--t1)' }}>Hacé clic</span> o arrastrá un PDF
                  </p>
                  <p className="text-xs" style={{ color: 'var(--t3)' }}>Solo archivos .pdf</p>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
          </div>

          {error && (
            <p className="text-xs px-3.5 py-2.5 rounded-lg" style={{ background: 'var(--danger-bg)', color: '#FCA5A5', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-50"
              style={{ background: 'var(--accent)' }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget.style.opacity = '0.85') }}
              onMouseLeave={(e) => { (e.currentTarget.style.opacity = '1') }}
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {loading ? 'Guardando...' : 'Guardar póliza'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function NuevaPolizaPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm" style={{ color: 'var(--t3)' }}>Cargando...</div>}>
      <NuevaPolizaForm />
    </Suspense>
  )
}
