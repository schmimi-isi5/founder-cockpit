'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Radar,
  SlidersHorizontal,
  MessageSquare,
  Activity,
  BookOpen,
  BarChart3,
  TrendingUp,
  BarChart2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const navItems = [
  { href: '/', label: 'Daily Cockpit', icon: LayoutDashboard },
  { href: '/portfolio', label: 'Portfolio Radar', icon: Radar },
  { href: '/prioritization', label: 'Priorisierungs-Workbench', icon: SlidersHorizontal },
  { href: '/ask', label: 'Ask-Your-Business', icon: MessageSquare },
  { href: '/signals', label: 'Signal Monitor', icon: Activity },
  { href: '/decisions', label: 'Decision Journal', icon: BookOpen },
  { href: '/founder-index', label: 'Founder-Independence-Index', icon: BarChart3 },
  { href: '/enterprise-value', label: 'Enterprise Value Drivers', icon: TrendingUp },
  { href: '/finanzdaten', label: 'Finanzdaten', icon: BarChart2 },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 flex flex-col h-full shrink-0 border-r border-sidebar-border bg-sidebar">
      <div className="px-6 py-5 border-b border-sidebar-border">
        <span
          className="text-2xl font-semibold tracking-tight"
          style={{
            fontFamily: 'var(--font-fraunces), Georgia, serif',
            color: 'var(--accent)',
          }}
        >
          Cockpit
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors',
                    isActive
                      ? 'text-[--accent] font-medium'
                      : 'text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent'
                  )}
                  style={
                    isActive
                      ? { backgroundColor: 'color-mix(in oklch, var(--accent) 12%, transparent)' }
                      : undefined
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="leading-none truncate">{label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="px-4 pb-2">
        <button
          onClick={() => {
            window.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true })
            )
          }}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-md border border-sidebar-border/50 text-[11px] text-sidebar-foreground/30 hover:text-sidebar-foreground/60 hover:border-sidebar-border transition-colors"
        >
          <span>Suche & Navigation</span>
          <kbd className="text-[10px] bg-sidebar-accent/50 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </button>
      </div>

      <div className="px-4 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback
              className="text-xs font-semibold"
              style={{
                backgroundColor: 'color-mix(in oklch, var(--accent) 15%, transparent)',
                color: 'var(--accent)',
              }}
            >
              M
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium text-sidebar-foreground leading-none">
              Michael
            </span>
            <span className="text-xs text-sidebar-foreground/50 mt-1 leading-none">Inhaber</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
