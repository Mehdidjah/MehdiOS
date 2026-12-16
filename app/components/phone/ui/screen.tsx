'use client'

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
  const [isScrolled, setIsScrolled] = useState(false)
  const [isTitleInBar, setIsTitleInBar] = useState(titlePlace === 'bar')

  return (
    <div className="absolute inset-0 flex flex-col bg-(--ios-background)">
      <div className="relative min-h-0 flex-1">
        <div
          className="h-full scrollbar-none overflow-y-auto overscroll-contain pt-[calc(var(--ios-top)+var(--ios-bar))]"
          onScroll={({ currentTarget: { scrollTop } }) => {
            setIsScrolled(scrollTop > 2)
            setIsTitleInBar(
              titlePlace === 'bar' || scrollTop > TITLE_SCROLL[titlePlace]
            )
          }}
          ref={scrollRef}
        >
          <div
            className={`pr-[calc(--spacing(4)+env(safe-area-inset-right))] pl-[calc(--spacing(4)+env(safe-area-inset-left))] ${
              footer ? 'pb-4' : 'pb-[calc(var(--ios-bottom)+--spacing(4))]'
            } ${className}`}
          >
            {titlePlace === 'large' && (
              <h1
                className={`truncate pb-3 text-[34px] leading-[41px] font-bold tracking-[-0.01em] ${
                  // Without a Back button there is room for it in the bar.
                  goBack ? '' : '-mt-12 pr-28'
                }`}
              >
                {title}
              </h1>
            )}
            {children}
          </div>
        </div>

        {/* Softens what scrolls up behind the status bar and the buttons. */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--ios-top)+var(--ios-bar)+16px)] bg-linear-to-b from-(--ios-background) from-50% to-transparent mask-linear-[to_bottom,#000_60%,transparent] backdrop-blur-[6px] transition-opacity duration-200 ${
            isScrolled ? '' : 'opacity-0'
          }`}
        />

        <header className="pointer-events-none absolute inset-x-0 top-(--ios-top) grid h-(--ios-bar) grid-cols-[minmax(44px,1fr)_auto_minmax(44px,1fr)] items-center gap-2 pr-[calc(--spacing(4)+env(safe-area-inset-right))] pl-[calc(--spacing(4)+env(safe-area-inset-left))]">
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
            className={`truncate text-[17px] font-semibold transition-opacity duration-150 ${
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
