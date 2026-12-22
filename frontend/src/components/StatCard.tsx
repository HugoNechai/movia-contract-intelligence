import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  variant: 'positive' | 'negative' | 'caution' | 'neutral'
}

const styles = {
  positive: 'bg-emerald-50 text-positive',
  negative: 'bg-red-50 text-negative',
  caution: 'bg-amber-50 text-caution',
  neutral: 'bg-slate-100 text-brand-800',
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  variant,
}: StatCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-white p-5 shadow-sm">

      <div className={`mb-5 inline-flex rounded-xl p-3 ${styles[variant]}`}>
        <Icon size={22} />
      </div>

      <p className="text-3xl font-semibold tracking-tight text-ink">
        {value}
      </p>

      <p className="mt-2 text-sm text-muted">
        {label}
      </p>
    </article>
  )
}
