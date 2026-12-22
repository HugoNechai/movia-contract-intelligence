import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  MessagesSquare,
  Send,
  Plus,
  ShieldCheck,
  LoaderCircle,
  AlertTriangle,
  ArrowUpRight,
  UserRound,
} from 'lucide-react'

import { askContract } from '../services/api'
import type { ConversationEntry } from '../types/assistant'

import DocumentLink from '../components/DocumentLink'
import MarkdownAnswer from '../components/MarkdownAnswer'

// Suggested contract questions
const suggestedQuestions = [
  'questionHeating',
  'questionEnvironment',
  'questionObligations',
  'questionBus',
] as const

const MAX_LENGTH = 2000

export default function ContractAssistant() {
  const { t, i18n } = useTranslation()

  const [question, setQuestion] = useState('')
  const [conversation, setConversation] = useState<ConversationEntry[]>([])
  const [pendingQuestion, setPendingQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  // Submit a question to the contract backend
  async function submitQuestion(text = question) {
    const value = text.trim()

    if (!value || loading || value.length > MAX_LENGTH) return

    setLoading(true)
    setError(false)
    setPendingQuestion(value)
    setQuestion('')

    try {
      const response = await askContract(value)

      setConversation((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          question: value,
          response,
        },
      ])
    } catch {
      setError(true)
      setQuestion(value)
    } finally {
      setLoading(false)
      setPendingQuestion('')
    }
  }

  // Reset the current conversation
  function resetConversation() {
    setConversation([])
    setQuestion('')
    setError(false)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Page introduction */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-600">
            Movia / A19X
          </p>

          <h1 className="text-3xl font-semibold tracking-tight text-ink">
            {t('assistantTitle')}
          </h1>

          <p className="mt-3 text-sm text-muted">
            {t('assistantDescription')}
          </p>
        </div>

        <button
          disabled={loading}
          onClick={resetConversation}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-3 text-sm font-medium hover:bg-canvas disabled:opacity-50"
        >
          <Plus size={18} />
          {t('newConversation')}
        </button>
      </section>

      {/* Conversation workspace */}
      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">

        {/* Empty conversation */}
        {conversation.length === 0 && !loading && (
          <div className="px-6 py-12 text-center md:px-12">

            <div className="mx-auto mb-6 inline-flex rounded-2xl bg-canvas p-5 text-brand-800">
              <MessagesSquare size={34} />
            </div>

            <h2 className="text-xl font-semibold text-ink">
              {t('assistantWelcome')}
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
              {t('assistantIntro')}
            </p>

            <div className="mt-10 text-left">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                {t('suggestedQuestions')}
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {suggestedQuestions.map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      setQuestion(t(key))
                      setError(false)
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 text-left text-sm text-brand-800 transition-colors hover:bg-canvas"
                  >
                    {t(key)}
                    <ArrowUpRight size={17} className="shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Conversation messages */}
        <div className="space-y-8 p-5 md:p-8">
          {conversation.map((entry) => (
            <article key={entry.id} className="space-y-5">

              {/* User question */}
              <div className="flex items-start justify-end gap-3">
                <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-brand-950 px-5 py-4 text-sm leading-relaxed text-white">
                  {entry.question}
                </div>

                <div className="rounded-xl bg-canvas p-3 text-brand-800">
                  <UserRound size={19} />
                </div>
              </div>

              {/* Assistant answer */}
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-canvas p-3 text-brand-800">
                  <MessagesSquare size={20} />
                </div>

                <div className="min-w-0 flex-1 space-y-4">

                  {entry.response.status === 'success' ? (
                    <div className="rounded-2xl rounded-tl-sm bg-canvas p-5">
                      <MarkdownAnswer
                        content={entry.response.answer}
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-caution">
                      {t(
                        entry.response.status === 'degraded'
                          ? 'assistantDegraded'
                          : 'assistantNoEvidence',
                      )}
                    </div>
                  )}

                  {/* Retrieved contract sources */}
                  {entry.response.sources.length > 0 && (
                    <section>
                      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                        {t('contractSources')}
                      </h3>

                      <div className="flex flex-wrap gap-2">
                        {entry.response.sources.map((source, index) => (
                          <DocumentLink
                            key={`${source.document}-${source.page}-${index}`}
                            filename={source.document}
                            page={source.page}
                          />
                        ))}
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-muted">
                        {i18n.language === 'en'
                          ? 'Retrieved pages may include additional context. Open the original document to verify the answer.'
                          : 'Fundne sider kan indeholde yderligere kontekst. Åbn originaldokumentet for at kontrollere svaret.'}
                      </p>
                    </section>
                  )}

                  {/* Evidence-only fallback */}
                  {entry.response.status === 'degraded' &&
                    entry.response.evidence?.map((item, index) => (
                      <details
                        key={`${item.source}-${item.page}-${index}`}
                        className="rounded-xl border border-border p-4"
                      >
                        <summary className="cursor-pointer text-sm font-medium">
                          {item.source} · {t('page')} {item.page}
                        </summary>

                        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">
                          {item.text}
                        </p>

                        <div className="mt-4">
                          <DocumentLink
                            filename={item.source}
                            page={item.page}
                          />
                        </div>
                      </details>
                    ))}

                  {entry.response.model && (
                    <p className="text-xs text-muted">
                      {t('model')}: {entry.response.model}
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}

          {/* Pending question and loading feedback */}
          {loading && (
            <div className="space-y-5">
              <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl bg-brand-950 px-5 py-4 text-sm text-white">
                {pendingQuestion}
              </div>

              <div
                role="status"
                className="flex items-center gap-3 text-sm text-muted"
              >
                <LoaderCircle
                  size={22}
                  className="animate-spin text-brand-600"
                />
                {t('searchingContract')}
              </div>
            </div>
          )}

          {/* Request failure */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-negative"
            >
              <AlertTriangle size={19} className="shrink-0" />
              {t('assistantError')}
            </div>
          )}
        </div>

        {/* Question composer */}
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void submitQuestion()
          }}
          className="border-t border-border p-5"
        >
          <div className="flex items-end gap-3 rounded-xl border border-border bg-canvas p-3 focus-within:border-brand-600">

            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              disabled={loading}
              maxLength={MAX_LENGTH}
              rows={3}
              aria-label={t('questionPlaceholder')}
              placeholder={t('questionPlaceholder')}
              className="min-w-0 flex-1 resize-y bg-transparent p-2 text-sm leading-relaxed text-ink outline-none"
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault()
                  void submitQuestion()
                }
              }}
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              aria-label={t('sendQuestion')}
              title={t('sendQuestion')}
              className="rounded-lg bg-brand-950 p-3 text-white hover:bg-brand-800 disabled:opacity-40"
            >
              {loading ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </div>

          <p className="mt-2 text-right text-xs text-muted">
            {question.length.toLocaleString(i18n.language)} / 2,000
          </p>

          <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <ShieldCheck size={18} className="shrink-0 text-brand-600" />

            <div className="space-y-1">
              <p>{t('assistantNotice')}</p>
              <p>{t('privacyNotice')}</p>
              <p>{t('independentQuestions')}</p>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}
