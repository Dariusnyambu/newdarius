'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, CheckSquare, BookOpen, DollarSign,
  Cigarette, Users, Send, Brain, ListTodo, Menu, X
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/habits',    icon: CheckSquare,     label: 'Habits' },
  { href: '/tasks',     icon: ListTodo,        label: 'Tasks' },
  { href: '/clients',   icon: Users,           label: 'Clients' },
  { href: '/books',     icon: BookOpen,        label: 'Books' },
  { href: '/finance',   icon: DollarSign,      label: 'Finance' },
  { href: '/quit',      icon: Cigarette,       label: 'Quit System' },
  { href: '/content',   icon: Send,            label: 'Content' },
  { href: '/coach',     icon: Brain,           label: 'AI Coach' },
]

export function Sidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-7 border-b border-dark-border">
        <div className="font-playfair font-black text-white text-xl tracking-wide">
          New <span className="text-gold">Darius</span>
        </div>
        <div className="text-[10px] text-white/30 uppercase tracking-widest mt-1">AI Life OS</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group',
                active
                  ? 'bg-gold/10 text-gold border border-gold/20'
                  : 'text-white/50 hover:text-white hover:bg-dark-hover'
              )}
            >
              <Icon size={18} className={active ? 'text-gold' : 'text-white/40 group-hover:text-white/70'} />
              {label}
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-6 py-5 border-t border-dark-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold text-sm">D</div>
          <div>
            <div className="text-xs font-semibold text-white">Darius</div>
            <div className="text-[10px] text-white/30">Royal Graphix CEO</div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 min-h-screen bg-dark-card border-r border-dark-border flex-col fixed top-0 left-0 z-40">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-dark-card border-b border-dark-border px-4 py-3 flex items-center justify-between">
        <div className="font-playfair font-black text-white text-lg">
          New <span className="text-gold">Darius</span>
        </div>
        <button onClick={() => setMobileOpen(v => !v)} className="text-white/60 hover:text-white">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute top-0 left-0 w-64 h-full bg-dark-card border-r border-dark-border">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}
