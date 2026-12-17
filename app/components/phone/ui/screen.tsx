'use client'

import { ScrollView } from '@/app/components/ui/scroll-view'
import { IconChevronLeft } from '@tabler/icons-react'
import { Button } from 'glisse'
import { type ReactNode, type Ref, useState } from 'react'
import { useNavBack } from './nav-stack'

/** How far to scroll until the title on the page is behind the bar. */
const TITLE_SCROLL = { bar: 0, large: 30, content: 150 }

/**
 * One page of an app: a bar with the way back and the page's actions, over
 * content that scrolls. A title on the page moves into the bar once it scrolls
 * away.
 */
export function Screen({
  actions,
  children,
  className = '',
  footer,
  scrollRef,
  title,
  titlePlace = 'bar',
}: {
  actions?: ReactNode
  children: ReactNode
  /** For the content below the title. */
  className?: string
  /** Stays above the bottom edge and above the keyboard. */
  footer?: ReactNode
  scrollRef?: Ref<HTMLDivElement>
  title: string
  /** In the bar, large above the content, or somewhere in the content itself. */
  titlePlace?: keyof typeof TITLE_SCROLL
}) {
  const goBack = useNavBack()
  const [isTitleInBar, setIsTitleInBar] = useState(titlePlace === 'bar')

  return (
    <div className="bg-background absolute inset-0 flex flex-col">
      <div className="relative flex min-h-0 flex-1">
        <ScrollView
          onScroll={(scrollTop) =>
            setIsTitleInBar(
              titlePlace === 'bar' || scrollTop > TITLE_SCROLL[titlePlace]
            )
          }
          ref={scrollRef}
        >
          <div
            className={`pr-[calc(--spacing(4)+env(safe-area-inset-right))] pl-[calc(--spacing(4)+env(safe-area-inset-left))] ${
              footer ? 'pb-4' : 'pb-[calc(var(--ios-bottom)+--spacing(4))]'
            } ${className}`}
          >
            {titlePlace === 'large' && (
              <h1
                className={`text-large-title truncate pb-3 font-bold tracking-[-0.01em] ${
                  // Without a Back button there is room for it in the bar.
                  goBack ? '' : '-mt-12 pr-28'
                }`}
              >
                {title}
              </h1>
            )}
            {children}
          </div>
        </ScrollView>

        <header className="pointer-events-none absolute inset-x-0 top-(--ios-top) grid h-[calc(var(--bar)-var(--ios-top))] grid-cols-[minmax(44px,1fr)_auto_minmax(44px,1fr)] items-center gap-2 pr-[calc(--spacing(4)+env(safe-area-inset-right))] pl-[calc(--spacing(4)+env(safe-area-inset-left))]">
          <div className="pointer-events-auto justify-self-start">
            {goBack && (
              <Button
                aria-label="Back"
                icon={<IconChevronLeft aria-hidden stroke={2.2} />}
                onClick={goBack}
              />
            )}
          </div>
          <p
            aria-hidden={titlePlace !== 'bar'}
            className={`text-body truncate font-semibold transition-opacity duration-150 ${
              isTitleInBar ? '' : 'opacity-0'
            }`}
          >
            {title}
          </p>
          <div className="pointer-events-auto flex items-center gap-2 justify-self-end">
            {actions}
          </div>
        </header>
      </div>
      {footer}
    </div>
  )
}
