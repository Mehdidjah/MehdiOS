import { ScrollView } from '@/app/components/ui/scroll-view'
import { navigate } from '@/app/features/chrome'
import { useDispatch } from '@/app/store'
import { getReadableUrl } from '@/app/utils/urls'
import { Spinner } from 'glisse'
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

  useEffect(() => {
    const request = new AbortController()

    fetchResults(query, request.signal)
      .then(setResponse)
      .catch(() => {
        if (request.signal.aborted) return
        setResponse({ error: 'The search results could not be loaded.' })
      })

    return () => request.abort()
  }, [query])

  return (
    <ScrollView className="phone:px-4 phone:pb-(--foot) px-6 pb-6">
      <div className="mx-auto max-w-[680px]">
        <h1 className="phone:pb-4 text-title truncate pt-2 pb-3 font-bold">
          {query}
        </h1>
        {!response && (
          <p className="text-body text-secondary flex items-center justify-center gap-2 pt-10">
            <Spinner aria-hidden /> Searching…
          </p>
        )}
        {response && results.length === 0 && (
          <p className="text-body text-secondary pt-10 text-center">
            {response.error ?? 'No results found.'}
          </p>
        )}
        <ul className="phone:space-y-3 space-y-2">
          {results.map(({ snippet, source, title, url }, index) => (
            <li key={`${url}-${index}`}>
              <button
                className="phone:rounded-[22px] phone:p-4 bg-cell hover:bg-pressed focus-visible:outline-tint active:bg-pressed w-full rounded-[14px] px-4 py-3 text-left transition-[background-color] duration-150 focus-visible:outline-2"
                onClick={() => dispatch(navigate({ url, title }))}
                type="button"
              >
                <span className="text-caption text-secondary block truncate">
                  {source} · {getReadableUrl(url)}
                </span>
                <span className="text-headline text-tint block pt-0.5 font-semibold">
                  {title}
                </span>
                {snippet && (
                  <span className="phone:text-subhead text-body text-secondary line-clamp-2 pt-0.5">
                    {snippet}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ScrollView>
  )
}
