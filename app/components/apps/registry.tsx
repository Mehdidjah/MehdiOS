'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { WindowLayout } from '@/app/components/window/window-layout'
import type { WindowSpec } from '@/app/components/window/window-spec'
import type { Folder } from '@/app/features/windows/folders'
import { iconSrc } from '@/app/utils/icons'
import { IconFolderOpen } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { createLazyApps } from './lazy-apps'

interface App {
  icon: string
  spec: WindowSpec
  /** Kept as one element, so moving or focusing its window never re-renders it. */
  content: ReactNode
}

function EmptyFolder() {
  return (
    <WindowLayout>
      <EmptyState icon={<IconFolderOpen />} title="This folder is empty" />
    </WindowLayout>
  )
}

const { lazyApp, preload } = createLazyApps()

const finder: Omit<App, 'icon'> = {
  spec: {
    appName: 'Finder',
    size: { width: 900, height: 600 },
    minSize: { width: 760, height: 420 },
  },
  content: lazyApp(() => import('./finder').then((app) => app.Finder)),
}

const apps: Record<string, App> = {
  messages: {
    icon: iconSrc.messages,
    spec: {
      size: { width: 900, height: 640 },
      minSize: { width: 660, height: 440 },
      offset: { x: 30, y: 10 },
    },
    content: lazyApp(() => import('./messages').then((app) => app.Messages)),
  },
  contact: {
    icon: iconSrc.contacts,
    spec: {
      size: { width: 840, height: 620 },
      minSize: { width: 660, height: 440 },
      offset: { x: -30, y: -10 },
    },
    content: lazyApp(() => import('./contacts').then((app) => app.Contacts)),
  },
  inotes: {
    icon: iconSrc.notes,
    spec: {
      size: { width: 1000, height: 640 },
      minSize: { width: 800, height: 440 },
    },
    content: lazyApp(() => import('./notes').then((app) => app.Notes)),
  },
  music: {
    icon: iconSrc.music,
    spec: {
      size: { width: 1000, height: 660 },
      minSize: { width: 800, height: 440 },
    },
    content: lazyApp(() => import('./music').then((app) => app.Music)),
  },
  chrome: {
    icon: iconSrc.safari,
    spec: {
      size: { width: 1080, height: 700 },
      minSize: { width: 640, height: 420 },
    },
    content: lazyApp(() => import('./browser').then((app) => app.Browser)),
  },
  calculator: {
    icon: iconSrc.calculator,
    spec: { size: { width: 244, height: 396 } },
    content: lazyApp(() =>
      import('./calculator').then((app) => app.Calculator)
    ),
  },
  projects: { ...finder, icon: iconSrc.folder },
  trash: { ...finder, icon: iconSrc.trash },
  'typing-master': {
    icon: iconSrc.typingMaster,
    spec: {
      size: { width: 760, height: 440 },
      minSize: { width: 560, height: 360 },
    },
    content: lazyApp(() =>
      import('./typing-master').then((app) => app.TypingMaster)
    ),
  },
  terminal: {
    icon: iconSrc.terminal,
    spec: {
      size: { width: 720, height: 460 },
      minSize: { width: 420, height: 260 },
    },
    content: lazyApp(() => import('./terminal').then((app) => app.Terminal)),
  },
  settings: {
    icon: iconSrc.settings,
    spec: {
      size: { width: 780, height: 600 },
      minSize: { width: 640, height: 420 },
      offset: { x: -60, y: 0 },
    },
    content: lazyApp(() => import('./settings').then((app) => app.Settings)),
  },
}

const emptyFolder: App = {
  icon: iconSrc.folder,
  spec: {
    size: { width: 720, height: 440 },
    minSize: { width: 420, height: 260 },
  },
  content: <EmptyFolder />,
}

/** The app behind a folder id. Folders made by the visitor are empty windows. */
export const getApp = (id: string) => apps[id] ?? emptyFolder

/** The name an app goes by in the menu bar and on its window. */
export const getAppName = ({ id, name }: Pick<Folder, 'id' | 'name'>) =>
  getApp(id).spec.appName ?? name

/** Downloads every app in the background, so windows open without waiting. */
export const preloadApps = preload
