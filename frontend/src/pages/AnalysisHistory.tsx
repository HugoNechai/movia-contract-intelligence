import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  History,
  Search,
  Trash2,
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react'

import {
  getHistory,
  deleteAnalysis,
  clearHistory,
} from '../services/history'

import FindingCard from '../components/FindingCard'
import StatCard from '../components/StatCard'

type Filter =
  | 'all'
  | 'potential_violation'
  | 'compliant'
  | 'insufficient_evidence'

export default function AnalysisHistory() {
  const { t, i18n } = useTranslation()
  const isEnglish = i18n.language === 'en'

  const [records, setRecords] = useState(getHistory)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [storageError, setStorageError] = useState(false)

  // Define bilingual interface labels
  const labels = {
    title: isEnglish ? 'Analysis History' : 'Analysehistorik',
    description: isEnglish
      ? 'Review and manage previously completed contract assessments.'
      : 'Gennemgå og administrer tidligere kontraktanalyser.',
    total: isEnglish ? 'Total analyses' : 'Analyser i alt',
    search: isEnglish ? 'Search reports...' : 'Søg i rapporter...',
    all: isEnglish ? 'All results' : 'Alle resultater',
    clear: isEnglish ? 'Clear history' : 'Ryd historik',
    empty: isEnglish ? 'No saved analyses yet' : 'Ingen gemte analyser endnu',
    emptyDescription: isEnglish
      ? 'Complete an analysis in Report Analysis to see it here.'
      : 'Gennemfør en rapportanalyse for at se den her.',
    noMatches: isEnglish
      ? 'No analyses match your search.'
      : 'Ingen analyser matcher din søgning.',
    delete: isEnglish ? 'Delete analysis' : 'Slet analyse',
    confirmDelete: isEnglish
      ? 'Delete this analysis?'
      : 'Vil du slette denne analyse?',
    confirmClear: isEnglish
      ? 'Delete all saved analyses? This cannot be undone.'
      : 'Vil du slette alle gemte analyser? Dette kan ikke fortrydes.',
    originalReport: isEnglish ? 'Original report' : 'Oprindelig rapport',
    localStorage: isEnglish
      ? 'History is stored locally in this browser.'
      : 'Historikken gemmes lokalt i denne browser.',
    storageError: isEnglish
      ? 'Unable to update local history.'
      : 'Den lokale historik kunne ikke opdateres.',
  }

  // Calculate statistics from saved assessments
  const statistics = useMemo(() => {
    const findings = records.flatMap(
      (record) => record.result.assessment?.findings ?? [],
    )

    return {
      total: records.length,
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
  }, [records])

  // Filter records by report content and assessment status
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()

    return records.filter((record) => {
      const findings = record.result.assessment?.findings ?? []

      const matchesSearch =
        record.report.toLowerCase().includes(query) ||
        findings.some((finding) =>
          [
            finding.requirement,
            finding.observation,
            finding.explanation,
            finding.recommendation,
          ].some((value) => value.toLowerCase().includes(query)),
        )

      const matchesFilter =
        filter === 'all' ||
        findings.some((finding) => finding.status === filter)

      return matchesSearch && matchesFilter
    })
  }, [records, search, filter])

  // Format timestamps using the selected language
  function formatDate(value: string) {
    return new Intl.DateTimeFormat(
      isEnglish ? 'en-GB' : 'da-DK',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    ).format(new Date(value))
  }

  // Delete an individual saved assessment
  function handleDelete(id: string) {
    if (!window.confirm(labels.confirmDelete)) return

    setStorageError(false)

    try {
      deleteAnalysis(id)
      setRecords(getHistory())

      if (expandedId === id) {
        setExpandedId(null)
      }
    } catch {
      setStorageError(true)
    }
  }

  // Remove all saved assessments
  function handleClear() {
    if (!window.confirm(labels.confirmClear)) return

    setStorageError(false)

    try {
      clearHistory()
      setRecords([])
      setExpandedId(null)
    } catch {
      setStorageError(true)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page introduction */}
      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-600">
          Movia / A19X
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {labels.title}
        </h1>

        <p className="mt-3 text-sm text-muted">
          {labels.description}
        </p>
      </section>

      {/* Historical assessment statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={labels.total}
          value={statistics.total}
          icon={History}
          variant="positive"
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
      </section>

      {/* Search and filtering controls */}
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex min-w-48 flex-1 items-center gap-3 rounded-lg border border-border px-4 py-3">
            <Search size={18} className="shrink-0 text-muted" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={labels.search}
              aria-label={labels.search}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as Filter)
            }
            aria-label={labels.all}
            className="rounded-lg border border-border bg-white px-4 py-3 text-sm text-ink"
          >
            <option value="all">{labels.all}</option>

            <option value="potential_violation">
              {t('violations')}
            </option>

            <option value="compliant">
              {t('compliant')}
            </option>

            <option value="insufficient_evidence">
              {t('uncertain')}
            </option>
          </select>

          <button
            onClick={handleClear}
            disabled={records.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-medium text-negative transition-colors hover:bg-red-50 disabled:opacity-40"
          >
            <Trash2 size={16} />
            {labels.clear}
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-muted">
          <ShieldCheck size={16} className="text-brand-600" />
          {labels.localStorage}
        </div>
      </section>

      {/* Storage operation failure */}
      {storageError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-negative"
        >
          <AlertTriangle size={18} />
          {labels.storageError}
        </div>
      )}

      {/* Empty history */}
      {records.length === 0 && (
        <section className="rounded-2xl border border-border bg-white p-12 text-center shadow-sm">
          <History
            size={40}
            className="mx-auto mb-4 text-muted"
          />

          <h2 className="text-lg font-semibold text-ink">
            {labels.empty}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {labels.emptyDescription}
          </p>
        </section>
      )}

      {/* Empty search results */}
      {records.length > 0 && filteredRecords.length === 0 && (
        <section className="rounded-2xl border border-border bg-white p-10 text-center">
          <Search
            size={32}
            className="mx-auto mb-4 text-muted"
          />

          <p className="text-sm text-muted">
            {labels.noMatches}
          </p>
        </section>
      )}

      {/* Saved assessment records */}
      <section className="space-y-4">
        {filteredRecords.map((record) => {
          const findings = record.result.assessment?.findings ?? []
          const isExpanded = expandedId === record.id

          const violations = findings.filter(
            (finding) => finding.status === 'potential_violation',
          ).length

          const compliant = findings.filter(
            (finding) => finding.status === 'compliant',
          ).length

          const uncertain = findings.filter(
            (finding) => finding.status === 'insufficient_evidence',
          ).length

          return (
            <article
              key={record.id}
              className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
            >

              {/* Record preview */}
              <div className="flex items-start gap-4 p-5">

                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : record.id)
                  }
                  aria-expanded={isExpanded}
                  className="flex min-w-0 flex-1 items-start gap-4 text-left"
                >
                  <div className="shrink-0 rounded-xl bg-canvas p-3 text-brand-800">
                    <ClipboardCheck size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 text-sm font-semibold leading-relaxed text-ink">
                      {record.report}
                    </h2>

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

                  <ChevronDown
                    size={20}
                    className={`mt-2 shrink-0 text-muted transition-transform ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  onClick={() => handleDelete(record.id)}
                  title={labels.delete}
                  aria-label={labels.delete}
                  className="shrink-0 rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-negative"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* Full saved assessment */}
              {isExpanded && (
                <div className="space-y-5 border-t border-border bg-canvas p-5">

                  <section className="rounded-xl border border-border bg-white p-5">
                    <h3 className="mb-3 text-sm font-semibold text-ink">
                      {labels.originalReport}
                    </h3>

                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {record.report}
                    </p>
                  </section>

                  <div className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 text-sm">
                    <ShieldCheck
                      size={20}
                      className="shrink-0 text-brand-600"
                    />
                    {t('humanReview')}
                  </div>

                  {findings.length === 0 && (
                    <p className="rounded-xl bg-white p-5 text-sm text-muted">
                      {t('noFindings')}
                    </p>
                  )}

                  {findings.map((finding, index) => (
                    <FindingCard
                      key={`${record.id}-${index}`}
                      finding={finding}
                      index={index}
                    />
                  ))}
                </div>
              )}
            </article>
          )
        })}
      </section>
    </div>
  )
}
