'use client'

import { createLazyApps } from '@/app/components/apps/lazy-apps'
import type { ReactNode } from 'react'
import { EmptyApp } from './empty-app'

interface PhoneApp {
  name: string
  /** Dark in both themes, like the Calculator of iOS. */
  isDark?: boolean
  content: ReactNode
}

const { lazyApp, preload } = createLazyApps()

const apps: Record<string, PhoneApp> = {
  messages: {
    name: 'Messages',
    content: lazyApp(() =>
      import('../apps/messages/phone').then((app) => app.PhoneMessages)
    ),
  },
  contact: {
    name: 'Contacts',
    content: lazyApp(() =>
      import('../apps/contacts/phone').then((app) => app.PhoneContacts)
    ),
  },
  inotes: {
    name: 'Notes',
    content: lazyApp(() =>
      import('../apps/notes/phone').then((app) => app.PhoneNotes)
    ),
  },
  music: {
    name: 'Music',
    content: lazyApp(() =>
      import('../apps/music/phone').then((app) => app.PhoneMusic)
    ),
  },
  chrome: {
    name: 'Safari',
    isDark: true,
    content: lazyApp(() =>
      import('../apps/browser/phone').then((app) => app.PhoneBrowser)
    ),
  },
  calculator: {
    name: 'Calculator',
    isDark: true,
    content: lazyApp(() =>
      import('../apps/calculator/phone').then((app) => app.PhoneCalculator)
    ),
  },
  projects: {
    name: 'Projects',
    content: lazyApp(() =>
      import('../apps/finder/phone').then((app) => app.PhoneProjects)
    ),
  },
  'typing-master': {
    name: 'Typing Master',
    content: lazyApp(() =>
      import('../apps/typing-master/phone').then((app) => app.PhoneTypingMaster)
    ),
  },
  terminal: {
    name: 'Terminal',
    content: lazyApp(() =>
      import('../apps/terminal/phone').then((app) => app.PhoneTerminal)
    ),
  },
  settings: {
    name: 'Settings',
    content: lazyApp(() =>
      import('../apps/settings/phone').then((app) => app.PhoneSettings)
    ),
  },
}

/** The Trash, and folders that were made on the desktop. */
const desktopFolder: PhoneApp = { name: 'Folder', content: <EmptyApp /> }

export const getPhoneApp = (id: string) => apps[id] ?? desktopFolder

/** Downloads every app in the background, so they open without waiting. */
export const preloadPhoneApps = preload
