import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  FileText,
  ArrowRight,
  ClipboardCheck,
  ShieldCheck,
  Inbox,
  History,
  ChartNoAxesColumn,
} from 'lucide-react'

import { useTranslation } from 'react-i18next'

import StatCard from '../components/StatCard'

import { getHistory } from '../services/history'
import type { Page } from '../types/navigation'

interface DashboardProps {
  onNavigate: (page: Page) => void
}

export default function Dashboard({
  onNavigate,
}: DashboardProps) {
  const { t, i18n } = useTranslation()
  const isEnglish = i18n.language === 'en'

  // Load saved assessments
  const records = getHistory()

  // Calculate metrics from actual saved findings
  const findings = records.flatMap(
    (record) => record.result.assessment?.findings ?? [],
  )

  const statistics = {
    totalAnalyses: records.length,
    violations: findings.filter(
      (finding) => finding.status === 'potential_violation',
    ).length,
    compliant: findings.filter(
      (finding) => finding.status === 'compliant',
    ).length,
    uncertain: findings.filter(
      (finding) => finding.status === 'insufficient_evidence',
    ).length,
  }

  const totalFindings =
    statistics.violations +
    statistics.compliant +
    statistics.uncertain

  const recentAnalyses = records.slice(0, 3)

  // Define bilingual dashboard labels
  const labels = {
    totalAnalyses: isEnglish
      ? 'Total analyses'
      : 'Analyser i alt',

    distribution: isEnglish
      ? 'Assessment distribution'
      : 'Fordeling af vurderinger',

    distributionDescription: isEnglish
      ? 'Distribution of findings across saved assessments.'
      : 'Fordeling af resultater på tværs af gemte analyser.',

    totalFindings: isEnglish
      ? 'Total findings'
      : 'Resultater i alt',

    recentAnalyses: isEnglish
      ? 'Recent analyses'
      : 'Seneste analyser',

    viewHistory: isEnglish
      ? 'View history'
      : 'Se historik',

    noFindings: isEnglish
      ? 'No assessment findings available yet.'
      : 'Ingen analyseresultater tilgængelige endnu.',

    statisticsNotice: isEnglish
      ? 'Statistics reflect saved analyses, not unique confirmed violations.'
      : 'Statistikken viser gemte analyser, ikke unikke bekræftede overtrædelser.',
  }

  // Configure assessment distribution
  const distribution = [
    {
      label: t('violations'),
      value: statistics.violations,
      color: 'bg-red-500',
      textColor: 'text-negative',
    },
    {
      label: t('compliant'),
      value: statistics.compliant,
      color: 'bg-emerald-500',
      textColor: 'text-positive',
    },
    {
      label: t('uncertain'),
      value: statistics.uncertain,
      color: 'bg-amber-400',
      textColor: 'text-caution',
    },
  ]

  // Calculate percentages safely
  function percentage(value: number) {
    return totalFindings > 0
      ? (value / totalFindings) * 100
      : 0
  }

  // Format saved analysis timestamps
  function formatDate(value: string) {
    return new Intl.DateTimeFormat(
      isEnglish ? 'en-GB' : 'da-DK',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    ).format(new Date(value))
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Dashboard introduction */}
      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-600">
          Movia / A19X
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {t('welcome')}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
          {t('description')}
        </p>
      </section>

      {/* Live contract analysis metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <StatCard
          label={labels.totalAnalyses}
          value={statistics.totalAnalyses}
          icon={History}
          variant="neutral"
        />

        <StatCard
          label={t('violations')}
          value={statistics.violations}
          icon={AlertTriangle}
          variant="negative"
        />

        <StatCard
          label={t('compliant')}
          value={statistics.compliant}
          icon={CheckCircle2}
          variant="positive"
        />

        <StatCard
          label={t('uncertain')}
          value={statistics.uncertain}
          icon={CircleHelp}
          variant="caution"
        />

        <StatCard
          label={t('pages')}
          value={199}
          icon={FileText}
          variant="neutral"
        />
      </section>

      {/* Primary analysis workflow */}
      <section className="relative overflow-hidden rounded-2xl bg-brand-950 p-7 text-white md:p-9">

        <ClipboardCheck
          size={220}
          strokeWidth={0.7}
          className="pointer-events-none absolute -right-8 -top-8 text-white/5"
        />

        <div className="relative max-w-xl">
          <div className="mb-5 inline-flex rounded-xl bg-white/10 p-3">
            <ClipboardCheck size={25} />
          </div>

          <h2 className="text-2xl font-semibold">
            {t('newAnalysis')}
          </h2>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            {t('analysisDescription')}
          </p>

          <button
            onClick={() => onNavigate('analysis')}
            className="mt-7 inline-flex items-center gap-3 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-200"
          >
            {t('startAnalysis')}
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Assessment distribution */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-xl bg-canvas p-3 text-brand-800">
            <ChartNoAxesColumn size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-ink">
              {labels.distribution}
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-muted">
              {labels.distributionDescription}
            </p>
          </div>
        </div>

        {totalFindings > 0 ? (
          <div className="space-y-5">

            <div className="flex items-end justify-between">
              <span className="text-sm text-muted">
                {labels.totalFindings}
              </span>

              <span className="text-3xl font-semibold text-ink">
                {totalFindings}
              </span>
            </div>

            {/* Proportional distribution bar */}
            <div
              aria-hidden="true"
              className="flex h-4 overflow-hidden rounded-full bg-canvas"
            >
              {distribution.map((item) => (
                <div
                  key={item.label}
                  className={`${item.color} transition-all duration-500`}
                  style={{
                    width: `${percentage(item.value)}%`,
                  }}
                />
              ))}
            </div>

            {/* Distribution legend */}
            <div className="space-y-4">
              {distribution.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-3 w-3 shrink-0 rounded-full ${item.color}`}
                    />

                    <span className="text-sm text-ink">
                      {item.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-semibold ${item.textColor}`}>
                      {item.value}
                    </span>

                    <span className="w-14 text-right text-xs text-muted">
                      {percentage(item.value).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted">
              {labels.statisticsNotice}
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-canvas p-8 text-center">
            <ChartNoAxesColumn
              size={32}
              className="mx-auto mb-3 text-muted"
            />

            <p className="text-sm text-muted">
              {labels.noFindings}
            </p>
          </div>
        )}
      </section>

      {/* Recent saved analyses */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-canvas p-3 text-brand-800">
              <History size={23} />
            </div>

            <h2 className="text-lg font-semibold text-ink">
              {labels.recentAnalyses}
            </h2>
          </div>

          <button
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-950"
          >
            {labels.viewHistory}
            <ArrowRight size={16} />
          </button>
        </div>

        {recentAnalyses.length === 0 ? (
          <div className="rounded-xl bg-canvas p-8 text-center">
            <Inbox
              size={32}
              className="mx-auto mb-4 text-slate-400"
            />

            <p className="text-sm font-medium text-muted">
              {t('noAnalysis')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentAnalyses.map((record) => {
              const recordFindings =
                record.result.assessment?.findings ?? []

              const violations = recordFindings.filter(
                (finding) =>
                  finding.status === 'potential_violation',
              ).length

              const compliant = recordFindings.filter(
                (finding) =>
                  finding.status === 'compliant',
              ).length

              const uncertain = recordFindings.filter(
                (finding) =>
                  finding.status === 'insufficient_evidence',
              ).length

              return (
                <article
                  key={record.id}
                  className="flex items-start gap-4 py-5"
                >
                  <div className="shrink-0 rounded-xl bg-canvas p-3 text-brand-800">
                    <ClipboardCheck size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium leading-relaxed text-ink">
                      {record.report}
                    </p>

                    <p className="mt-2 text-xs text-muted">
                      {formatDate(record.createdAt)}
                      {' · '}
                      {record.result.model}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">

                      <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-1 text-xs text-negative">
                        <AlertTriangle size={13} />
                        {violations} {t('violations')}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs text-positive">
                        <CheckCircle2 size={13} />
                        {compliant} {t('compliant')}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs text-caution">
                        <CircleHelp size={13} />
                        {uncertain} {t('uncertain')}
                      </span>

                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Responsible AI notice */}
      <section className="flex items-start gap-3 rounded-xl border border-border bg-white p-4">
        <ShieldCheck
          size={22}
          className="shrink-0 text-brand-600"
        />

        <div>
          <p className="text-sm font-medium text-ink">
            {t('humanReview')}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            {t('demoNotice')}
          </p>
        </div>
      </section>
    </div>
  )
}
