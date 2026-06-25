'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LayoutDashboard, Users, FilePlus, LogOut, FileText } from 'lucide-react'

const nav = [
  { href: '/dashboard', label: 'Inicio', icon: LayoutDashboard },
  { href: '/personas', label: 'Personas', icon: Users },
  { href: '/polizas/nueva', label: 'Nueva Póliza', icon: FilePlus },
]

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--s0)' }}>
      {/* Sidebar */}
      <aside className="w-52 shrink-0 fixed top-0 left-0 h-full flex flex-col z-20" style={{ background: 'var(--s1)', borderRight: '1px solid var(--b0)' }}>
        {/* Logo */}
        <div className="px-5 py-5 flex items-center gap-2.5" style={{ borderBottom: '1px solid var(--b0)' }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--accent)' }}>
            <FileText className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none tracking-tight" style={{ color: 'var(--t1)' }}>Pólizas</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>Gestión de seguros</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="text-[10px] font-semibold tracking-widest uppercase px-2 mb-2" style={{ color: 'var(--t3)' }}>Menú</p>
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href.split('/').slice(0, 2).join('/')))
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-all group"
                style={{
                  background: active ? 'var(--accent-bg)' : 'transparent',
                  color: active ? 'var(--accent-fg)' : 'var(--t2)',
                  border: active ? '1px solid var(--accent-border)' : '1px solid transparent',
                }}
                onMouseEnter={(e) => { if (!active) { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--b0)'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--t1)' } }}
                onMouseLeave={(e) => { if (!active) { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--t2)' } }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid var(--b0)' }}>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm w-full transition-all"
            style={{ color: 'var(--t3)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--danger-bg)'; e.currentTarget.style.color = '#FCA5A5' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--t3)' }}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-52 min-h-screen">
        <main className="max-w-5xl mx-auto px-8 py-8">{children}</main>
      </div>
    </div>
  )
}
