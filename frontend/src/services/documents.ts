export interface ContractDocument {
  id: string
  filename: string
  title: string
  reference: string
  date: string
  pages: number
  url: string
  language: string
  historical: boolean
}

// Public contract document registry
export const contracts: ContractDocument[] = [
  {
    id: 'a19x',
    filename: 'movia_a19x.pdf',
    title: 'Movia — Udbudsmateriale A19X',
    reference: 'A19X',
    date: '2020-08',
    pages: 199,
    url: `${import.meta.env.BASE_URL}contracts/movia_a19x.pdf`,
    language: 'da',
    historical: true,
  },
]

// Resolve a known document and its requested page
export function getDocumentUrl(
  filename: string,
  page = 1,
): string | null {
  const document = contracts.find(
    (item) => item.filename === filename,
  )

  if (!document) return null

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > document.pages
  ) {
    return null
  }

  return `${document.url}#page=${page}`
}
