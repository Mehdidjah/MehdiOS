import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'
import { Wallpaper } from './components/desktop/wallpaper'
import { Dock } from './components/dock'
import { TopBar } from './components/top-bar'
import './globals.css'
import { ReduxProvider } from './providers/redux-provider'

const title = 'MehdiOS'
const description = 'Creating macOS version as portfolio'
const previewImage = '/assets/background/macos-tahoe.jpg'

const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
)

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  title,
  description,
  metadataBase,
  openGraph: {
    title,
    description,
    images: [
      {
        url: previewImage,
        width: 1200,
        height: 630,
        alt: 'MehdiOS - macOS Portfolio',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [previewImage],
  },
}

/*
  Glisse's script brings its stylesheet. Importing it here too would load it
  twice, and the boot screen covers the page until the script has run.
*/
export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="overflow-x-hidden">
      <body className="h-screen max-w-full overflow-hidden overflow-x-hidden">
        <ReduxProvider>
          <ThemeProvider
            enableSystem
            // Glisse reads `data-theme`, Tailwind's `dark:` the class.
            attribute={['class', 'data-theme']}
            disableTransitionOnChange
          >
            <Wallpaper />
            <TopBar />
            {children}
            <Dock />
            <div id="modal" />
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  )
}
