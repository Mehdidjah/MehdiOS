'use client'

import { useWallpaper } from '@/app/hooks/use-wallpaper'
import {
  SidebarInset,
  SidebarProvider,
  Toolbar,
  type ToolbarEntry,
  ToolbarTitle,
} from 'glisse'
import Image from 'next/image'
import type { CSSProperties, ReactNode } from 'react'
import { useWindow } from './window-context'
import { WindowControls } from './window-controls'
import { WindowDragArea } from './window-drag-area'

/** Narrower than this, the sidebar opens over the content. */
const SIDEBAR_BREAKPOINT = 600

const barWithTabs = { '--bar': '92px' } as CSSProperties

/**
 * The inside of every window: a glass sidebar beside the content, and a toolbar
 * that floats over it. The content fills the window, so let it scroll in a
 * `ScrollView`, or keep it clear of the toolbar with `--bar`.
 */
export function WindowLayout({
  accent,
  backdrop,
  children,
  sidebar,
  tabs,
  toolbar,
}: {
  /** For an app with a color of its own. */
  accent?: 'amber' | 'rose'
  /** Fills the window behind its content and its sidebar. */
  backdrop?: ReactNode
  children?: ReactNode
  /** A `WindowSidebar`. */
  sidebar?: ReactNode
  /** A `WindowTabs`, below the toolbar. */
  tabs?: ReactNode
  /** What follows the window controls. Without it, the name of the app. */
  toolbar?: ToolbarEntry[]
}) {
  const { appName } = useWindow()

  const content = (
    <>
      {backdrop ? (
        <div className="absolute inset-y-0 right-0 left-[calc(-1*var(--lg-sidebar-room,0px))] overflow-hidden">
          {backdrop}
        </div>
      ) : (
        sidebar && <DesktopTint />
      )}
      <WindowDragArea
        as="header"
        className="@container absolute inset-x-0 top-0 z-10"
      >
        <Toolbar
          aria-label={`${appName} toolbar`}
          className="h-13 ps-(--toolbar-start) pe-2 transition-[padding] [transition-duration:330ms] ease-out motion-reduce:transition-none"
          items={toolbar ?? [<ToolbarTitle key="title" title={appName} />]}
        />
        {tabs && <div className="px-2">{tabs}</div>}
      </WindowDragArea>
      {children}
    </>
  )

  return (
    <div
      className="relative h-full"
      data-accent={accent}
      style={tabs ? barWithTabs : undefined}
    >
      {/* They stay where they are while the sidebar comes and goes. */}
      <div className="absolute top-5 left-5 z-30">
        <WindowControls />
      </div>
      {sidebar ? (
        <SidebarProvider breakpoint={SIDEBAR_BREAKPOINT} shortcut={false}>
          {sidebar}
          <SidebarInset>{content}</SidebarInset>
        </SidebarProvider>
      ) : (
        <main className="relative flex h-full flex-col">{content}</main>
      )}
    </div>
  )
}

/** Some of the wallpaper behind the sidebar, for its glass to let through. */
function DesktopTint() {
  return (
    <div className="absolute inset-y-0 right-full w-(--lg-sidebar-room,0px) overflow-hidden mask-linear-[to_right,#000_40%,transparent]">
      <Image
        alt=""
        className="scale-125 object-cover opacity-30 blur-[20px] saturate-150 dark:opacity-60"
        draggable={false}
        fill
        sizes="240px"
        src={useWallpaper()}
      />
    </div>
  )
}
