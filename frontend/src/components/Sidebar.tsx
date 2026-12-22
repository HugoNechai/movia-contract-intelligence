import {
  BusFront,
  LayoutDashboard,
  ClipboardCheck,
  MessagesSquare,
  BookOpen,
  History,
  Activity,
  ShieldCheck,
} from 'lucide-react'

import { useTranslation } from 'react-i18next'
import type { Page } from '../types/navigation'

interface SidebarProps {
  activePage: Page
  onNavigate: (page: Page) => void
}

// Define workspace navigation
const navigation = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'analysis', icon: ClipboardCheck },
  { id: 'assistant', icon: MessagesSquare },
  { id: 'documents', icon: BookOpen },
  { id: 'history', icon: History },
  { id: 'settings', icon: Activity },
] as const

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  const { t } = useTranslation()

  return (
    <aside className="flex w-full shrink-0 flex-col bg-brand-950 text-white md:sticky md:top-0 md:h-screen md:w-64">

      {/* Product identity */}
      <div className="flex items-center gap-3 px-6 py-7">
        <div className="rounded-xl bg-white/10 p-3">
          <BusFront size={24} />
        </div>

        <div>
          <div className="text-sm font-semibold">
            Contract Intelligence
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {t('prototype')}
          </div>
        </div>
      </div>

      {/* Workspace navigation */}
      <nav className="flex-1 space-y-1 px-4">
        <div className="mb-3 px-3 text-xs font-medium uppercase tracking-widest text-slate-400">
          {t('workspace')}
        </div>

        {navigation.map(({ id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            aria-current={activePage === id ? 'page' : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors ${
              activePage === id
                ? 'bg-white/15 font-medium text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Icon size={19} />
            {t(id)}
          </button>
        ))}
      </nav>

      {/* Human oversight notice */}
      <div className="m-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <ShieldCheck size={21} className="mb-3 text-emerald-300" />

        <p className="text-xs leading-relaxed text-slate-300">
          {t('humanReview')}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          {t('historicalContract')}
        </p>
      </div>
    </aside>
  )
}
