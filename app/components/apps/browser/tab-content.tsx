import { type BrowserTab, getTabUrl } from '@/app/features/chrome'
import { getSearchQuery } from '@/app/utils/urls'
import { PageFrame } from './page-frame'
import { SearchResults } from './search-results'
import { StartPage } from './start-page'

/** What a tab shows: the start page, a search or a web page. */
export function TabContent({ tab }: { tab: BrowserTab }) {
  const url = getTabUrl(tab)
  const searchQuery = getSearchQuery(url)
  const loadKey = `${tab.id}:${tab.loadId}`

  if (searchQuery) return <SearchResults key={loadKey} query={searchQuery} />
  if (url) return <PageFrame key={loadKey} title={tab.title} url={url} />
  return <StartPage />
}
