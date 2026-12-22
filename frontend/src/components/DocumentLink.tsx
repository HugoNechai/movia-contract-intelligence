import { FileText, ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getDocumentUrl } from '../services/documents'

interface DocumentLinkProps {
  filename: string
  page: number
}

export default function DocumentLink({
  filename,
  page,
}: DocumentLinkProps) {
  const { i18n } = useTranslation()
  const isEnglish = i18n.language === 'en'

  const url = getDocumentUrl(filename, page)

  const pageLabel = isEnglish ? 'Page' : 'Side'

  // Display unavailable sources without a clickable link
  if (!url) {
    return (
      <div className="inline-flex items-center gap-3 rounded-lg border border-border bg-canvas px-4 py-3 text-muted">
        <FileText size={18} />

        <div>
          <p className="text-sm font-medium">
            {pageLabel} {page}
          </p>

          <p className="text-xs">
            {filename}
          </p>

          <p className="mt-1 text-xs">
            {isEnglish
              ? 'Source unavailable'
              : 'Kilde ikke tilgængelig'}
          </p>
        </div>
      </div>
    )
  }

  // Open the original contract at the referenced page
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-3 rounded-lg border border-border bg-white px-4 py-3 transition-colors hover:border-brand-600 hover:bg-canvas"
    >
      <FileText
        size={18}
        className="shrink-0 text-brand-600"
      />

      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">
          {pageLabel} {page}
        </p>

        <p className="text-xs text-muted">
          {filename}
        </p>
      </div>

      <ExternalLink
        size={15}
        className="ml-2 shrink-0 text-muted group-hover:text-brand-600"
      />
    </a>
  )
}
