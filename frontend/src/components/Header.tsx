import { Globe2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Page } from '../types/navigation'

interface HeaderProps {
  activePage: Page
}

export default function Header({ activePage }: HeaderProps) {
  const { t, i18n } = useTranslation()

  return (
    <header className="flex min-h-18 flex-wrap items-center justify-between gap-4 border-b border-border bg-white px-6 py-4 lg:px-8">

      {/* Current workspace location */}
      <div>
        <p className="text-xs text-muted">
          Contract Intelligence
        </p>

        <h2 className="mt-1 text-sm font-semibold text-ink">
          {t(activePage)}
        </h2>
      </div>

      {/* Language selector */}
      <div className="flex items-center gap-3">
        <Globe2 size={18} className="text-muted" />

        <div className="flex rounded-lg border border-border bg-canvas p-1">
          {(['da', 'en'] as const).map((language) => (
            <button
              key={language}
              onClick={() => void i18n.changeLanguage(language)}
              aria-pressed={i18n.language === language}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                i18n.language === language
                  ? 'bg-brand-900 text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {language.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
