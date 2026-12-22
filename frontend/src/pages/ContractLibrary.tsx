import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  FileText,
  BookOpen,
  ExternalLink,
  Download,
  ShieldCheck,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { contracts, getDocumentUrl } from '../services/documents'

// Contract library interface translations
const translations = {
  da: {
    title: 'Kontraktbibliotek',
    description: 'Gennemse og kontrollér originalt kontraktmateriale.',
    collection: 'Kontraktdokumenter',
    documentType: 'Offentligt udbudsmateriale',
    historical: 'Historisk dokument',
    language: 'Dansk',
    view: 'Vis dokument',
    open: 'Åbn PDF',
    download: 'Download',
    quickAccess: 'Hurtig adgang',
    environment: 'Miljødokumentation',
    heating: 'Kabineopvarmning og nulemissionsbusser',
    viewer: 'Dokumentvisning',
    notice: 'Dokumentet er historisk og repræsenterer ikke nødvendigvis gældende kontraktkrav.',
    previous: 'Forrige side',
    next: 'Næste side',
    goToPage: 'Gå til side',
  },
  en: {
    title: 'Contract Library',
    description: 'Browse and verify original contract documentation.',
    collection: 'Contract documents',
    documentType: 'Public tender material',
    historical: 'Historical document',
    language: 'Danish',
    view: 'View document',
    open: 'Open PDF',
    download: 'Download',
    quickAccess: 'Quick access',
    environment: 'Environmental documentation',
    heating: 'Cabin heating and zero-emission buses',
    viewer: 'Document viewer',
    notice: 'This historical document does not necessarily represent current contractual requirements.',
    previous: 'Previous page',
    next: 'Next page',
    goToPage: 'Go to page',
  },
}

export default function ContractLibrary() {
  const { t, i18n } = useTranslation()

  const language = i18n.language === 'en' ? 'en' : 'da'
  const labels = translations[language]

  const contract = contracts[0]

  const [page, setPage] = useState(1)
  const [pageInput, setPageInput] = useState('1')
  const [viewerOpen, setViewerOpen] = useState(false)

  const documentUrl = getDocumentUrl(contract.filename, page)

  // Navigate to a specific PDF page
  function openPage(targetPage: number) {
    if (
      !Number.isInteger(targetPage) ||
      targetPage < 1 ||
      targetPage > contract.pages
    ) return

    setPage(targetPage)
    setPageInput(String(targetPage))
    setViewerOpen(true)
  }

  const quickLinks = [
    { page: 102, title: labels.environment },
    { page: 105, title: labels.heating },
  ]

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

      {/* Document collection */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">
          {labels.collection}
        </h2>

        <article className="rounded-2xl border border-border bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-start gap-5">
            <div className="rounded-2xl bg-red-50 p-5 text-negative">
              <FileText size={36} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-semibold text-ink">
                {contract.title}
              </h3>

              <p className="mt-2 text-sm text-muted">
                {labels.documentType}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  'PDF',
                  contract.date,
                  `${contract.pages} ${t('pages')}`,
                  labels.language,
                  labels.historical,
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-canvas px-3 py-1.5 text-xs font-medium text-muted"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Document actions */}
          <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-6">

            <button
              onClick={() => openPage(1)}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-950 px-4 py-3 text-sm font-medium text-white hover:bg-brand-800"
            >
              <BookOpen size={18} />
              {labels.view}
            </button>

            <a
              href={contract.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium text-brand-800 hover:bg-canvas"
            >
              <ExternalLink size={18} />
              {labels.open}
            </a>

            <a
              href={contract.url}
              download={contract.filename}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium text-brand-800 hover:bg-canvas"
            >
              <Download size={18} />
              {labels.download}
            </a>
          </div>
        </article>
      </section>

      {/* Frequently used contract sections */}
      <section className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold">
          {labels.quickAccess}
        </h2>

        <div className="grid gap-3 md:grid-cols-2">
          {quickLinks.map((item) => (
            <button
              key={item.page}
              onClick={() => openPage(item.page)}
              className="flex items-center gap-4 rounded-xl border border-border p-4 text-left hover:bg-canvas"
            >
              <div className="rounded-lg bg-canvas p-3 text-brand-600">
                <FileText size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">
                  {item.title}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {t('page')} {item.page}
                </p>
              </div>

              <ArrowUpRight size={18} className="text-muted" />
            </button>
          ))}
        </div>
      </section>

      {/* Embedded browser PDF viewer */}
      {viewerOpen && documentUrl && (
        <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-4">

            <h2 className="font-semibold text-ink">
              {labels.viewer}
            </h2>

            <div className="flex flex-wrap items-center gap-3">

              <button
                onClick={() => openPage(page - 1)}
                disabled={page === 1}
                aria-label={labels.previous}
                className="rounded-lg border border-border p-2 hover:bg-canvas disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>

              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  openPage(Number(pageInput))
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="number"
                  min={1}
                  max={contract.pages}
                  required
                  value={pageInput}
                  onChange={(event) => setPageInput(event.target.value)}
                  aria-label={labels.goToPage}
                  className="w-20 rounded-lg border border-border p-2 text-center text-sm"
                />

                <span className="text-sm text-muted">
                  / {contract.pages}
                </span>

                <button
                  type="submit"
                  className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-canvas"
                >
                  {labels.goToPage}
                </button>
              </form>

              <button
                onClick={() => openPage(page + 1)}
                disabled={page === contract.pages}
                aria-label={labels.next}
                className="rounded-lg border border-border p-2 hover:bg-canvas disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>

              <a
                href={documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={labels.open}
                className="rounded-lg border border-border p-2 hover:bg-canvas"
              >
                <ExternalLink size={18} />
              </a>
            </div>
          </div>

          <iframe
            key={documentUrl}
            src={documentUrl}
            title={contract.title}
            className="h-[75vh] min-h-125 w-full border-0"
          />
        </section>
      )}

      {/* Historical document notice */}
      <section className="flex items-start gap-3 rounded-xl border border-border bg-white p-5">
        <ShieldCheck
          size={22}
          className="shrink-0 text-brand-600"
        />

        <p className="text-sm leading-relaxed text-muted">
          {labels.notice}
        </p>
      </section>
    </div>
  )
}
