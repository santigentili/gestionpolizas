import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: poliza } = await supabase
    .from('polizas')
    .select('storage_path, archivo_nombre, numero_poliza')
    .eq('access_token', token)
    .single()

  if (!poliza?.storage_path) {
    return new NextResponse('PDF no encontrado', { status: 404 })
  }

  const { data: fileData, error } = await supabase.storage
    .from('polizas')
    .download(poliza.storage_path)

  if (error || !fileData) {
    return new NextResponse('Error al obtener el PDF', { status: 500 })
  }

  const name = poliza.numero_poliza
    ? `Poliza-${poliza.numero_poliza}.pdf`
    : (poliza.archivo_nombre ?? 'poliza.pdf')
  const fileName = encodeURIComponent(name)

  return new NextResponse(fileData, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${fileName}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
