import { closeWindow } from '@/app/features/windows'
import { getHostname, getSearchQuery, isSameUrl } from '@/app/utils/urls'
import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'

export const MAX_TABS = 8

export interface BrowserTab {
  id: string
  title: string
  /** Visited URLs, oldest first. Empty on the start page. */
  history: string[]
  historyIndex: number
  /** Changes whenever Safari, and not the page itself, has to load the URL. */
  loadId: number
}

interface ChromeState {
  tabs: BrowserTab[]
  focusedTab: string
}

interface Page {
  url: string
  title?: string
}

const createTab = (): BrowserTab => ({
  id: nanoid(),
  title: 'New Tab',
  history: [],
  historyIndex: -1,
  loadId: 0,
})

const createState = (): ChromeState => {
  const tab = createTab()
  return { tabs: [tab], focusedTab: tab.id }
}

export const getTabUrl = ({ history, historyIndex }: BrowserTab) =>
  history[historyIndex] ?? ''

const getDefaultTitle = (url: string) =>
  getSearchQuery(url) || getHostname(url).split('.')[0] || 'New Tab'

const findFocusedTab = (state: ChromeState) =>
  state.tabs.find((tab) => tab.id === state.focusedTab)

const visit = (tab: BrowserTab, { title, url }: Page) => {
  const knownIndex = tab.history.findLastIndex((entry) => isSameUrl(entry, url))

  if (knownIndex === -1) {
    tab.history = [...tab.history.slice(0, tab.historyIndex + 1), url]
    tab.historyIndex = tab.history.length - 1
  } else {
    tab.historyIndex = knownIndex
  }
  tab.title = title || getDefaultTitle(url)
}

const addTab = (state: ChromeState, page?: Page) => {
  if (state.tabs.length >= MAX_TABS) return

  const tab = createTab()
  if (page) visit(tab, page)
  state.tabs.push(tab)
  state.focusedTab = tab.id
}

const chromeSlice = createSlice({
  name: 'chrome',
  initialState: createState,
  reducers: {
    addNewTab: (state) => addTab(state),
    openUrlTab: (state, action: PayloadAction<Page>) =>
      addTab(state, action.payload),
    /** Opens a page in a new tab, or in the one shown if that is still empty. */
    openPage: (state, action: PayloadAction<Page>) => {
      const tab = findFocusedTab(state)
      const isReused =
        tab && (tab.history.length === 0 || state.tabs.length >= MAX_TABS)

      if (!isReused) return addTab(state, action.payload)
      visit(tab, action.payload)
      tab.loadId += 1
    },
    removeTab: (state, action: PayloadAction<string>) => {
      state.tabs = state.tabs.filter((tab) => tab.id !== action.payload)
      if (state.focusedTab === action.payload) {
        state.focusedTab = state.tabs.at(-1)?.id ?? ''
      }
    },
    focusTab: (state, action: PayloadAction<string>) => {
      state.focusedTab = action.payload
    },
    /** Loads a page or a search in the focused tab. */
    navigate: (state, action: PayloadAction<Page>) => {
      const tab = findFocusedTab(state)
      if (!tab) return

      visit(tab, action.payload)
      tab.loadId += 1
    },
    /** Follows the page when a link or a redirect took it somewhere else. */
    syncPage: (state, action: PayloadAction<Page>) => {
      const tab = findFocusedTab(state)
      if (!tab) return

      const { title, url } = action.payload
      if (!isSameUrl(url, getTabUrl(tab))) visit(tab, { title, url })
      else if (title) tab.title = title
    },
    moveInHistory: (state, action: PayloadAction<-1 | 1>) => {
      const tab = findFocusedTab(state)
      const nextUrl = tab?.history[tab.historyIndex + action.payload]
      if (!tab || !nextUrl) return

      tab.historyIndex += action.payload
      tab.title = getDefaultTitle(nextUrl)
      tab.loadId += 1
    },
    reloadTab: (state) => {
      const tab = findFocusedTab(state)
      if (tab) tab.loadId += 1
    },
    showStartPage: (state) => {
      const tab = findFocusedTab(state)
      if (tab) {
        Object.assign(tab, {
          title: 'Start Page',
          history: [],
          historyIndex: -1,
        })
      }
    },
  },
  extraReducers: (builder) => {
    // Safari starts over with one empty tab the next time it opens.
    builder.addCase(closeWindow, (state, action) =>
      action.payload === 'chrome' ? createState() : state
    )
  },
  selectors: {
    selectFocusedTab: (state) => findFocusedTab(state) ?? state.tabs[0],
  },
})

export const {
  addNewTab,
  openUrlTab,
  openPage,
  removeTab,
  focusTab,
  navigate,
  syncPage,
  moveInHistory,
  reloadTab,
  showStartPage,
} = chromeSlice.actions

export const { selectFocusedTab } = chromeSlice.selectors

export const chromeReducer = chromeSlice.reducer
