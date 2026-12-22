import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownAnswerProps {
  content: string
}

export default function MarkdownAnswer({
  content,
}: MarkdownAnswerProps) {
  return (
    <div className="space-y-4 wrap-break-word text-sm leading-relaxed text-ink">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: ({ children }) => (
            <h2 className="mb-3 mt-5 text-lg font-semibold">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h3 className="mb-3 mt-5 text-base font-semibold">
              {children}
            </h3>
          ),
          h3: ({ children }) => (
            <h4 className="mb-2 mt-4 font-semibold">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="mb-3 last:mb-0">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold">
              {children}
            </strong>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 list-disc space-y-2 pl-5">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 list-decimal space-y-2 pl-5">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-2 border-brand-600 pl-4 text-muted">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-border bg-white p-3 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-border p-3">
              {children}
            </td>
          ),
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-lg bg-white p-3">
              {children}
            </pre>
          ),

          // Disable AI-generated external links and images
          a: ({ children }) => <span>{children}</span>,
          img: () => null,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
