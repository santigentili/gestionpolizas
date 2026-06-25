export interface Persona {
  id: string
  nombre: string
  apellido: string
  dni: string | null
  telefono: string | null
  email: string | null
  created_at: string
}

export interface Poliza {
  id: string
  persona_id: string
  numero_poliza: string | null
  descripcion: string | null
  fecha_vencimiento: string | null
  archivo_url: string | null
  archivo_nombre: string | null
  storage_path: string | null
  access_token: string | null
  created_at: string
  personas?: Persona
}
