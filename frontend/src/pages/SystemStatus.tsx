import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Activity,
  Server,
  Cpu,
  Database,
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  LoaderCircle,
} from 'lucide-react'

import { checkHealth } from '../services/api'
import type { HealthCheckResult } from '../services/api'

type SystemState = 'checking' | 'online' | 'offline'

// Verify browser storage availability
function checkLocalStorage(): boolean {
  const key = `movia-health-check-${Date.now()}`

  try {
    localStorage.setItem(key, 'ok')

    const available = localStorage.getItem(key) === 'ok'

    localStorage.removeItem(key)

    return available
  } catch {
    return false
  }
}

export default function SystemStatus() {
  const { i18n } = useTranslation()
  const isEnglish = i18n.language === 'en'

  const [status, setStatus] =
    useState<SystemState>('checking')

  const [health, setHealth] =
    useState<HealthCheckResult | null>(null)

  const [storageAvailable, setStorageAvailable] =
    useState<boolean | null>(null)

  const [lastChecked, setLastChecked] =
    useState<string | null>(null)

  // Define bilingual interface labels
  const labels = {
    title: isEnglish
      ? 'System Status'
      : 'Systemstatus',

    description: isEnglish
      ? 'Monitor backend connectivity and system configuration.'
      : 'Overvåg backendforbindelse og systemkonfiguration.',

    checking: isEnglish
      ? 'Checking system'
      : 'Kontrollerer systemet',

    online: isEnglish
      ? 'Backend operational'
      : 'Backend fungerer',

    offline: isEnglish
      ? 'Backend unavailable or unhealthy'
      : 'Backend utilgængelig eller med fejl',

    refresh: isEnglish
      ? 'Run diagnostics'
      : 'Kør diagnostik',

    backend: isEnglish
      ? 'Backend connection'
      : 'Backendforbindelse',

    responseTime: isEnglish
      ? 'Response time'
      : 'Svartid',

    storage: isEnglish
      ? 'Local storage'
      : 'Lokalt lager',

    available: isEnglish
      ? 'Available'
      : 'Tilgængelig',

    unavailable: isEnglish
      ? 'Unavailable'
      : 'Utilgængelig',

    lastChecked: isEnglish
      ? 'Last checked'
      : 'Senest kontrolleret',

    aiConfiguration: isEnglish
      ? 'AI configuration'
      : 'AI-konfiguration',

    provider: isEnglish
      ? 'AI provider'
      : 'AI-udbyder',

    primary: isEnglish
      ? 'Primary model'
      : 'Primær model',

    fallback: isEnglish
      ? 'Fallback model'
      : 'Reservemodel',

    configured: isEnglish
      ? 'Configuration received'
      : 'Konfiguration modtaget',

    notVerified: isEnglish
      ? 'AI availability not verified'
      : 'AI-tilgængelighed ikke verificeret',

    aiNotice: isEnglish
      ? 'The health endpoint verifies backend connectivity and reports AI configuration. It does not send a request to Gemini.'
      : 'Health-endpointet kontrollerer backendforbindelsen og viser AI-konfigurationen. Det sender ikke en forespørgsel til Gemini.',

    privacyTitle: isEnglish
      ? 'Data handling'
      : 'Datahåndtering',

    privacyNotice: isEnglish
      ? 'Analysis history is stored locally in this browser. AI requests are processed by an external provider. Use public or synthetic data only.'
      : 'Analysehistorikken gemmes lokalt i denne browser. AI-forespørgsler behandles af en ekstern udbyder. Brug kun offentlige eller syntetiske data.',

    noConfiguration: isEnglish
      ? 'AI configuration could not be retrieved.'
      : 'AI-konfigurationen kunne ikke hentes.',
  }

  // Execute system diagnostics
  async function runDiagnostics() {
    setStatus('checking')
    setHealth(null)

    setStorageAvailable(checkLocalStorage())

    try {
      const result = await checkHealth()

      setHealth(result)

      setStatus(
        result.data.status === 'ok'
          ? 'online'
          : 'offline',
      )
    } catch {
      setStatus('offline')
    } finally {
      setLastChecked(new Date().toISOString())
    }
  }

  // Run diagnostics when the page opens
  useEffect(() => {
    void runDiagnostics()
  }, [])

  // Format the latest diagnostic timestamp
  function formatDate(value: string) {
    return new Intl.DateTimeFormat(
      isEnglish ? 'en-GB' : 'da-DK',
      {
        dateStyle: 'medium',
        timeStyle: 'medium',
      },
    ).format(new Date(value))
  }

  const statusStyles = {
    checking: {
      icon: LoaderCircle,
      label: labels.checking,
      style: 'bg-slate-50 text-muted',
    },
    online: {
      icon: CheckCircle2,
      label: labels.online,
      style: 'bg-emerald-50 text-positive',
    },
    offline: {
      icon: AlertTriangle,
      label: labels.offline,
      style: 'bg-red-50 text-negative',
    },
  }

  const currentStatus = statusStyles[status]
  const StatusIcon = currentStatus.icon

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

      {/* Backend status overview */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-canvas p-4 text-brand-800">
              <Activity size={28} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-ink">
                {labels.backend}
              </h2>

              <span
                role="status"
                className={`mt-2 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${currentStatus.style}`}
              >
                <StatusIcon
                  size={16}
                  className={
                    status === 'checking'
                      ? 'animate-spin'
                      : ''
                  }
                />

                {currentStatus.label}
              </span>
            </div>
          </div>

          <button
            onClick={() => void runDiagnostics()}
            disabled={status === 'checking'}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                status === 'checking'
                  ? 'animate-spin'
                  : ''
              }
            />

            {labels.refresh}
          </button>
        </div>

        <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted">
          <Clock size={15} />

          {labels.lastChecked}:

          {lastChecked
            ? formatDate(lastChecked)
            : '—'}
        </div>
      </section>

      {/* Diagnostic metrics */}
      <section className="grid gap-4 sm:grid-cols-3">

        <article className="rounded-2xl border border-border bg-white p-5 shadow-sm">
          <div className="mb-4 inline-flex rounded-xl bg-canvas p-3 text-brand-800">
            <Server size={23} />
          </div>

          <p className="text-xs font-medium text-muted">
            {labels.backend}
          </p>

          <p className={`mt-2 text-lg font-semibold ${
            status === 'online'
              ? 'text-positive'
              : status === 'offline'
                ? 'text-negative'
                : 'text-muted'
          }`}>
            {status === 'online'
              ? labels.available
              : status === 'offline'
                ? labels.unavailable
                : labels.checking}
          </p>
        </article>

        <article className="rounded-2xl border border-border bg-white p-5 shadow-sm">
          <div className="mb-4 inline-flex rounded-xl bg-canvas p-3 text-brand-800">
            <Clock size={23} />
          </div>

          <p className="text-xs font-medium text-muted">
            {labels.responseTime}
          </p>

          <p className="mt-2 text-2xl font-semibold text-ink">
            {health
              ? `${health.responseTime} ms`
              : '—'}
          </p>
        </article>

        <article className="rounded-2xl border border-border bg-white p-5 shadow-sm">
          <div className="mb-4 inline-flex rounded-xl bg-canvas p-3 text-brand-800">
            <Database size={23} />
          </div>

          <p className="text-xs font-medium text-muted">
            {labels.storage}
          </p>

          <p className={`mt-2 text-lg font-semibold ${
            storageAvailable === true
              ? 'text-positive'
              : storageAvailable === false
                ? 'text-negative'
                : 'text-muted'
          }`}>
            {storageAvailable === null
              ? labels.checking
              : storageAvailable
                ? labels.available
                : labels.unavailable}
          </p>
        </article>
      </section>

      {/* AI provider configuration */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-canvas p-3 text-brand-800">
              <Cpu size={24} />
            </div>

            <h2 className="text-lg font-semibold text-ink">
              {labels.aiConfiguration}
            </h2>
          </div>

          {health && (
            <span className="inline-flex items-center gap-2 rounded-lg bg-canvas px-3 py-2 text-xs font-medium text-brand-800">
              <CheckCircle2 size={15} />
              {labels.configured}
            </span>
          )}
        </div>

        {health ? (
          <div className="divide-y divide-border">
            {[
              [labels.provider, health.data.provider],
              [labels.primary, health.data.primary_model],
              [labels.fallback, health.data.fallback_model],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex flex-wrap items-center justify-between gap-3 py-5"
              >
                <span className="text-sm text-muted">
                  {label}
                </span>

                <span className="break-all rounded-lg bg-canvas px-3 py-2 font-mono text-sm text-ink">
                  {value}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-canvas p-5 text-sm text-muted">
            {status === 'checking'
              ? labels.checking
              : labels.noConfiguration}
          </p>
        )}

        {/* Distinguish configuration from provider availability */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle
            size={20}
            className="shrink-0 text-caution"
          />

          <div>
            <p className="text-sm font-semibold text-caution">
              {labels.notVerified}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-ink">
              {labels.aiNotice}
            </p>
          </div>
        </div>
      </section>

      {/* Data handling information */}
      <section className="flex items-start gap-3 rounded-xl border border-border bg-white p-5">
        <ShieldCheck
          size={23}
          className="shrink-0 text-brand-600"
        />

        <div>
          <h2 className="text-sm font-semibold text-ink">
            {labels.privacyTitle}
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            {labels.privacyNotice}
          </p>
        </div>
      </section>
    </div>
  )
}
