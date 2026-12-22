import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  FileText,
  ChevronDown,
} from 'lucide-react'

import { useTranslation } from 'react-i18next'
import type { Finding } from '../types/analysis'

import DocumentLink from './DocumentLink'

interface FindingCardProps {
  finding: Finding
  index: number
}

// Map assessment statuses to visual indicators
const statusStyles = {
  potential_violation: {
    icon: AlertTriangle,
    style: 'bg-red-50 text-negative',
  },
  compliant: {
    icon: CheckCircle2,
    style: 'bg-emerald-50 text-positive',
  },
  insufficient_evidence: {
    icon: CircleHelp,
    style: 'bg-amber-50 text-caution',
  },
}

export default function FindingCard({
  finding,
  index,
}: FindingCardProps) {
  const { t } = useTranslation()
  const status = statusStyles[finding.status]
  const Icon = status.icon

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">

      {/* Finding status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <span className="text-sm font-semibold text-muted">
          #{String(index + 1).padStart(2, '0')}
        </span>

        <span className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${status.style}`}>
          <Icon size={16} />
          {t(finding.status)}
        </span>
      </div>

      {/* Structured assessment */}
      <div className="space-y-5 p-6">
        {[
          ['requirement', finding.requirement],
          ['observation', finding.observation],
          ['explanation', finding.explanation],
        ].map(([label, value]) => (
          <section key={label}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {t(label)}
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
              {value}
            </p>
          </section>
        ))}

        {/* Recommended follow-up */}
        <section className="rounded-xl bg-canvas p-4">
          <h3 className="mb-2 text-sm font-semibold text-brand-800">
            {t('recommendation')}
          </h3>

          <p className="text-sm leading-relaxed text-ink">
            {finding.recommendation}
          </p>
        </section>

        {/* Direct access to the original contract */}
        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
            {t('contractSources')}
          </h3>

          <DocumentLink
            filename={finding.source}
            page={finding.page}
          />
        </section>

        {/* Expandable contract evidence */}
        <details className="group rounded-xl border border-border">
          <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
            <FileText size={19} className="shrink-0 text-brand-600" />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {t('evidence')}
              </p>

              <p className="mt-1 break-all text-xs text-muted">
                {finding.source} · {t('page')} {finding.page}
              </p>
            </div>

            <ChevronDown
              size={18}
              className="transition-transform group-open:rotate-180"
            />
          </summary>

          <div className="border-t border-border p-4">
            <p className="mb-3 text-xs text-muted">
              {t('unverifiedQuote')}
            </p>

            <blockquote className="whitespace-pre-wrap border-l-2 border-brand-600 pl-4 text-sm leading-relaxed text-ink">
              {finding.evidence_quote}
            </blockquote>
          </div>
        </details>
      </div>
    </article>
  )
}
