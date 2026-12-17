import { syncPage } from '@/app/features/chrome'
import { useDispatch } from '@/app/store'
import { useEffect, useRef, useState } from 'react'

interface PageMessage {
  type?: string
  url?: string
  title?: string
}

/**
 * Shows a web page through the proxy. Only the first `url` is loaded: later
 * changes are reports from the page about where it already went. Mount it with
 * a new `key` to load something else.
 */
export function PageFrame({ title, url }: { title: string; url: string }) {
  const dispatch = useDispatch()
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [src] = useState(
    () => `/api/browser/proxy?url=${encodeURIComponent(url)}`
  )

  useEffect(() => {
    const handleMessage = (event: MessageEvent<PageMessage>) => {
      // Proxied pages run in an opaque sandbox origin ("null"), so trust the
      // message only when it comes from this window's own page frame.
      if (event.source !== frameRef.current?.contentWindow) return
      if (event.data.type !== 'browser:page') return

      const pageUrl = event.data.url?.trim() ?? ''
      if (/^https?:\/\//.test(pageUrl)) {
        dispatch(syncPage({ url: pageUrl, title: event.data.title?.trim() }))
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [dispatch])

  return (
    // The page scrolls on its own, so it can't pass below the bars.
    <div className="phone:pb-(--foot) min-h-0 flex-1 pt-(--bar)">
      <iframe
        allowFullScreen
        className="block size-full border-0 bg-white"
        ref={frameRef}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox allow-modals"
        src={src}
        title={title}
      />
    </div>
  )
}
