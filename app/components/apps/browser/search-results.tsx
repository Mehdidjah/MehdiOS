import { navigate } from '@/app/features/chrome'
import { useDispatch } from '@/app/store'
import { useEffect, useState } from 'react'

interface SearchResult {
  title: string
  url: string
  snippet: string
  source: string
}

interface SearchResponse {
  results?: SearchResult[]
  error?: string
}

const fetchResults = async (query: string, signal: AbortSignal) => {
  const response = await fetch(
    `/api/browser/search?q=${encodeURIComponent(query)}`,
    { cache: 'no-store', signal }
  )
  if (!response.ok) throw new Error('Search failed')

  return (await response.json()) as SearchResponse
}

/** Searches once. Mount it with a new `key` to search again. */
export function SearchResults({ query }: { query: string }) {
  const dispatch = useDispatch()
  const [response, setResponse] = useState<SearchResponse | null>(null)
  const results = response?.results ?? []
  const status = !response
    ? 'Searching for results...'
    : (response.error ??
      (results.length === 0 ? 'No results found for this query.' : null))

  useEffect(() => {
    const request = new AbortController()

    fetchResults(query, request.signal)
      .then(setResponse)
      .catch(() => {
        if (request.signal.aborted) return
        setResponse({ error: 'Unable to load search results right now.' })
      })

    return () => request.abort()
  }, [query])

  return (
    <div className="h-full overflow-auto bg-[#1a1a1e] px-4 py-5 text-white sm:px-7">
      <div className="mx-auto w-full max-w-3xl">
        <p className="phone:text-[13px] phone:text-white/65 text-[11px] font-medium tracking-[0.12em] text-white/45 uppercase">
          Search results
        </p>
        <h2 className="mt-1 truncate text-xl font-semibold tracking-[-0.03em]">
          {query}
        </h2>
        <div className="mt-5 space-y-2.5">
          {status ? (
            <div className="phone:text-[15px] phone:text-white/70 rounded-xl border border-white/[0.1] bg-white/[0.07] p-4 text-center text-[13px] text-white/55">
              {status}
            </div>
          ) : (
            results.map(({ snippet, source, title, url }, index) => (
              <button
                className="w-full rounded-xl border border-white/[0.1] bg-white/[0.07] p-3.5 text-left transition hover:bg-white/[0.12]"
                key={`${url}-${index}`}
                onClick={() => dispatch(navigate({ url, title }))}
                type="button"
              >
                <p className="phone:text-[13px] text-[11px] font-medium text-[#64b5ff]">
                  {source}
                </p>
                <h3 className="phone:text-[17px] mt-1 text-[15px] font-semibold text-white">
                  {title}
                </h3>
                <p className="phone:text-[15px] phone:text-white/70 mt-1.5 line-clamp-2 text-[12px] leading-5 text-white/55">
                  {snippet || url}
                </p>
                <p className="phone:text-[13px] phone:text-white/60 mt-2 truncate text-[11px] text-white/35">
                  {url}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
