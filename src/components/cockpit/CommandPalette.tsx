'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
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
import { Dialog, DialogContent } from '@/components/ui/dialog'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { projects } from '@/data/projects'
import { cn } from '@/lib/utils'
import type { HorizonType } from '@/lib/types'

const NAV_ITEMS = [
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

const STATUS_DOT: Record<string, string> = {
  'on-track': 'bg-emerald-400',
  'at-risk': 'bg-amber-400',
  critical: 'bg-red-400',
  completed: 'bg-muted-foreground/30',
}

const HORIZON_LABEL: Record<HorizonType, string> = {
  exit: 'Exit',
  margin: 'Marge',
  delivery: 'Lieferung',
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function navigate(href: string) {
    setOpen(false)
    router.push(href)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-0 gap-0 max-w-lg overflow-hidden">
        <Command>
          <CommandInput placeholder="Suchen oder navigieren…" />
          <CommandList>
            <CommandEmpty>Keine Ergebnisse.</CommandEmpty>

            <CommandGroup heading="Module">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                <CommandItem
                  key={href}
                  value={label}
                  onSelect={() => navigate(href)}
                >
                  <Icon className="h-4 w-4 mr-2 text-muted-foreground/50 shrink-0" />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup heading="Projekte">
              {projects.map((project) => (
                <CommandItem
                  key={project.id}
                  value={`${project.name} ${project.client}`}
                  onSelect={() => navigate(`/projects/${project.id}`)}
                >
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full shrink-0 mr-2',
                      STATUS_DOT[project.status]
                    )}
                  />
                  <span className="flex-1 truncate">{project.name}</span>
                  <span className="ml-2 text-[11px] text-muted-foreground/40 shrink-0">
                    {HORIZON_LABEL[project.horizon]}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
