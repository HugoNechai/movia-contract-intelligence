import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  ClipboardCheck,
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  ShieldCheck,
  FileText,
  FlaskConical,
} from 'lucide-react'

import { analyzeReport } from '../services/api'
import { saveAnalysis } from '../services/history'
import type { AnalysisResponse } from '../types/analysis'

import FindingCard from '../components/FindingCard'
import StatCard from '../components/StatCard'
import DocumentLink from '../components/DocumentLink'

// Define synthetic demonstration reports
const scenarios = [
  {
    label: 'demoViolation',
    report: 'Et fyr med lokale NOx-emissioner i en nulemissionsbus var aktivt ved 12 °C. Movia anmodede desuden skriftligt om ledelseserklæring i henhold til afsnit 5.1.1 for 60 dage siden. Operatøren har hverken fremsendt et certifikat eller en skriftlig erklæring.',
  },
  {
    label: 'demoCompliant',
    report: 'Et brændstofdrevet fyr med lokale emissioner i en nulemissionsbus var aktivt ved 3 °C. Fyret slår automatisk fra over 5 °C, og chaufføren kan forhindres i at aktivere det.',
  },
  {
    label: 'demoUncertain',
    report: 'Operatøren rapporterer, at et fyr i en nulemissionsbus var aktivt. Udetemperaturen og fyrets emissioner er ikke oplyst.',
  },
]

const MAX_LENGTH = 15000

export default function ReportAnalysis() {
  const { t, i18n } = useTranslation()

  const [report, setReport] = useState('')
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [storageError, setStorageError] = useState(false)

  // Submit the report and save completed assessments
  async function handleAnalysis() {
    const submittedReport = report.trim()

    if (
      !submittedReport ||
      loading ||
      submittedReport.length > MAX_LENGTH
    ) return

    setLoading(true)
    setError(false)
    setStorageError(false)
    setResult(null)

    try {
      const response = await analyzeReport(submittedReport)

      setResult(response)

      // Save successful assessments to local history
      if (response.status === 'success' && response.assessment) {
        try {
          saveAnalysis(submittedReport, response)
        } catch (error) {
          console.warn('Unable to save analysis history:', error)
          setStorageError(true)
        }
      }
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  // Reset the current workspace
  function resetAnalysis(text = '') {
    setReport(text)
    setResult(null)
    setError(false)
    setStorageError(false)
  }

  // Calculate metrics from actual assessment findings
  const findings = result?.assessment?.findings ?? []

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
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page introduction */}
      <section>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-600">
          Movia / A19X
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {t('reportTitle')}
        </h1>

        <p className="mt-3 text-sm text-muted">
          {t('reportDescription')}
        </p>
      </section>

      {/* Report input workspace */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-canvas p-3 text-brand-800">
            <ClipboardCheck size={23} />
          </div>

          <h2 className="text-lg font-semibold">
            {t('reportInput')}
          </h2>
        </div>

        {/* Demonstration scenarios */}
        <div className="mb-5">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted">
            <FlaskConical size={16} />
            {t('demoScenarios')}
          </div>

          <div className="flex flex-wrap gap-2">
            {scenarios.map((scenario) => (
              <button
                key={scenario.label}
                disabled={loading}
                onClick={() => resetAnalysis(scenario.report)}
                className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand-800 transition-colors hover:bg-canvas disabled:opacity-50"
              >
                {t(scenario.label)}
              </button>
            ))}
          </div>
        </div>

        {/* Operator report editor */}
        <textarea
          value={report}
          onChange={(event) => resetAnalysis(event.target.value)}
          disabled={loading}
          maxLength={MAX_LENGTH}
          aria-label={t('reportInput')}
          placeholder={t('reportPlaceholder')}
          className="min-h-56 w-full resize-y rounded-xl border border-border bg-canvas p-4 text-sm leading-relaxed text-ink outline-none focus:border-brand-600"
        />

        <div className="mt-2 text-right text-xs text-muted">
          {report.length.toLocaleString(i18n.language)} / {MAX_LENGTH.toLocaleString(i18n.language)}
        </div>

        {/* Privacy and language information */}
        <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
          <ShieldCheck size={18} className="shrink-0 text-brand-600" />

          <div>
            <p>{t('privacyNotice')}</p>
            <p className="mt-1">{t('outputLanguage')}</p>

            <p className="mt-1">
              {i18n.language === 'en'
                ? 'Completed analyses and reports are saved locally in this browser. Use public or synthetic data only.'
                : 'Gennemførte analyser og rapporter gemmes lokalt i denne browser. Brug kun offentlige eller syntetiske data.'}
            </p>
          </div>
        </div>

        {/* Analysis controls */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            onClick={() => void handleAnalysis()}
            disabled={!report.trim() || loading}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <ClipboardCheck size={18} />
            )}

            {t(loading ? 'analyzing' : 'runAnalysis')}
          </button>

          <button
            disabled={loading}
            onClick={() => resetAnalysis()}
            className="rounded-lg border border-border px-5 py-3 text-sm font-medium text-muted hover:bg-canvas disabled:opacity-50"
          >
            {t('clear')}
          </button>
        </div>
      </section>

      {/* Loading feedback */}
      {loading && (
        <section
          role="status"
          className="rounded-2xl border border-border bg-white p-10 text-center"
        >
          <LoaderCircle
            size={32}
            className="mx-auto mb-4 animate-spin text-brand-600"
          />

          <h2 className="font-semibold">
            {t('analyzing')}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {t('analyzingDescription')}
          </p>
        </section>
      )}

      {/* Request failure */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-negative"
        >
          <AlertTriangle size={20} className="shrink-0" />
          {t('error')}
        </div>
      )}

      {/* History storage failure */}
      {storageError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-caution"
        >
          <AlertTriangle size={20} className="shrink-0" />

          {i18n.language === 'en'
            ? 'The analysis is available, but it could not be saved to local history.'
            : 'Analysen er tilgængelig, men kunne ikke gemmes i den lokale historik.'}
        </div>
      )}

      {/* Successful assessment */}
      {result?.status === 'success' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {t('results')}
            </h2>

            <span className="text-xs text-muted">
              {t('model')}: {result.model}
            </span>
          </div>

          {/* Confirm successful history storage */}
          {!storageError && result.assessment && (
            <div
              role="status"
              className="flex items-center gap-2 text-sm text-positive"
            >
              <CheckCircle2 size={17} />

              {i18n.language === 'en'
                ? 'Analysis saved to history'
                : 'Analysen er gemt i historikken'}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label={t('violations')}
              value={violations}
              icon={AlertTriangle}
              variant="negative"
            />

            <StatCard
              label={t('compliant')}
              value={compliant}
              icon={CheckCircle2}
              variant="positive"
            />

            <StatCard
              label={t('uncertain')}
              value={uncertain}
              icon={CircleHelp}
              variant="caution"
            />
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 text-sm">
            <ShieldCheck size={20} className="text-brand-600" />
            {t('humanReview')}
          </div>

          {findings.length === 0 && (
            <p className="rounded-xl bg-white p-5 text-sm text-muted">
              {t('noFindings')}
            </p>
          )}

          {findings.map((finding, index) => (
            <FindingCard
              key={`${finding.source}-${finding.page}-${index}`}
              finding={finding}
              index={index}
            />
          ))}
        </section>
      )}

      {/* No relevant contract evidence */}
      {result?.status === 'no_evidence' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-caution">
          {t('noEvidence')}
        </div>
      )}

      {/* Evidence-only fallback when AI is unavailable */}
      {result?.status === 'degraded' && (
        <section className="space-y-4">
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-caution"
          >
            {t('degraded')}
          </div>

          {result.evidence?.map((item, index) => (
            <details
              key={`${item.source}-${item.page}-${index}`}
              className="rounded-xl border border-border bg-white p-5"
            >
              <summary className="cursor-pointer text-sm font-medium">
                <FileText size={18} className="mr-2 inline text-brand-600" />
                {item.source} · {t('page')} {item.page}
              </summary>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">
                {item.text}
              </p>

              {/* Open retrieved evidence in the original PDF */}
              <div className="mt-5">
                <DocumentLink
                  filename={item.source}
                  page={item.page}
                />
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  )
}
