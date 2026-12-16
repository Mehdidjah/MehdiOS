'use client'

import { AppErrorBoundary } from '@/app/components/window/app-error-boundary'
import { Activity, memo, Suspense } from 'react'
import { AppIcon } from './app-icon'
import { getPhoneApp } from './apps'
import { PhoneAppContext } from './phone-app-context'

const foreground = { isForeground: true }
const background = { isForeground: false }

/**
 * An app that is running. In the background it keeps its state, but its effects
 * stop and it is not drawn.
 */
export const AppFrame = memo(function AppFrame({
  id,
  isForeground,
  isVisible,
  zIndex,
}: {
  id: string
  isForeground: boolean
  isVisible: boolean
  zIndex: number
}) {
  const { content, isDark, name } = getPhoneApp(id)

  return (
    <div
      aria-label={name}
      className={`pointer-events-auto absolute inset-0 origin-top-left overflow-hidden outline-none ${
        isVisible ? '' : 'hidden'
      } ${isDark ? 'dark' : ''}`}
      data-app={id}
      data-theme={isDark ? 'dark' : undefined}
      inert={!isForeground}
      role="region"
      style={{ zIndex }}
      tabIndex={-1}
    >
      <div className="absolute inset-0 bg-(--ios-background) text-(--ios-label)">
        <Activity mode={isVisible ? 'visible' : 'hidden'}>
          <PhoneAppContext value={isForeground ? foreground : background}>
            <AppErrorBoundary
              fallback={
                <p className="flex h-full items-center justify-center px-8 text-center text-[17px]">
                  This app could not be opened. Reload the page to try again.
                </p>
              }
            >
              <Suspense fallback={null}>{content}</Suspense>
            </AppErrorBoundary>
          </PhoneAppContext>
        </Activity>
      </div>
      <div
        className="pointer-events-none absolute top-0 left-0 opacity-0"
        data-launch-icon
      >
        <AppIcon id={id} />
      </div>
    </div>
  )
})
