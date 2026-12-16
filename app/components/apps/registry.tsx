'use client'

import {
  windowSpecs,
  type WindowSpec,
} from '@/app/components/window/window-specs'
import type { Folder } from '@/app/features/windows/folders'
import { iconSrc } from '@/app/utils/icons'
import { type ComponentType, lazy, type ReactNode } from 'react'

interface App {
  icon: string
  spec: WindowSpec
  /** Kept as one element, so moving or focusing its window never re-renders it. */
  content?: ReactNode
}

const loaders: (() => Promise<unknown>)[] = []

/** Splits an app into its own chunk, which `preloadApps` fetches ahead of use. */
const lazyApp = (load: () => Promise<ComponentType>) => {
  const loadModule = async () => ({ default: await load() })
  const LazyApp = lazy(loadModule)

  loaders.push(loadModule)
  return <LazyApp />
}

const finder: Omit<App, 'icon'> = {
  spec: windowSpecs.finder,
  content: lazyApp(() => import('./finder').then((app) => app.Finder)),
}

const apps: Record<string, App> = {
  messages: {
    icon: iconSrc.messages,
    spec: windowSpecs.communication,
    content: lazyApp(() => import('./messages').then((app) => app.Messages)),
  },
  contact: {
    icon: iconSrc.contacts,
    spec: windowSpecs.communication,
    content: lazyApp(() => import('./contacts').then((app) => app.Contacts)),
  },
  inotes: {
    icon: iconSrc.notes,
    spec: windowSpecs.media,
    content: lazyApp(() => import('./notes').then((app) => app.Notes)),
  },
  music: {
    icon: iconSrc.music,
    spec: windowSpecs.media,
    content: lazyApp(() => import('./music').then((app) => app.Music)),
  },
  chrome: {
    icon: iconSrc.safari,
    spec: windowSpecs.browser,
    content: lazyApp(() => import('./browser').then((app) => app.Browser)),
  },
  calculator: {
    icon: iconSrc.calculator,
    spec: windowSpecs.calculator,
    content: lazyApp(() =>
      import('./calculator').then((app) => app.Calculator)
    ),
  },
  projects: { ...finder, icon: iconSrc.folder },
  trash: { ...finder, icon: iconSrc.trash },
  'typing-master': {
    icon: iconSrc.typingMaster,
    spec: windowSpecs.standard,
    content: lazyApp(() =>
      import('./typing-master').then((app) => app.TypingMaster)
    ),
  },
  terminal: {
    icon: iconSrc.terminal,
    spec: windowSpecs.standard,
    content: lazyApp(() => import('./terminal').then((app) => app.Terminal)),
  },
  settings: {
    icon: iconSrc.settings,
    spec: windowSpecs.settings,
    content: lazyApp(() => import('./settings').then((app) => app.Settings)),
  },
}

const emptyFolder: App = { icon: iconSrc.folder, spec: windowSpecs.standard }

/** The app behind a folder id. Folders made by the visitor are empty windows. */
export const getApp = (id: string) => apps[id] ?? emptyFolder

/** The name an app goes by in the menu bar and on its window. */
export const getAppName = ({ id, name }: Pick<Folder, 'id' | 'name'>) =>
  getApp(id).spec.appName ?? name

/** Downloads every app in the background, so windows open without waiting. */
export const preloadApps = () => {
  for (const load of loaders) void load()
}
