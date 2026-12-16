'use client'

import { lazy, Suspense, useState } from 'react'
import { preloadApps } from './components/apps/registry'
import { BootScreen } from './components/desktop/boot-screen'
import { LockScreen } from './components/desktop/lock-screen'

const loadDesktop = async () => ({
  default: (await import('./components/desktop')).Desktop,
})

const Desktop = lazy(loadDesktop)

export default function Home() {
  const [screen, setScreen] = useState<'boot' | 'lock' | 'desktop'>('boot')

  const showLockScreen = () => {
    setScreen('lock')
    // Downloaded now, so nothing is left to wait for after unlocking.
    void loadDesktop()
    preloadApps()
  }

  if (screen === 'boot') return <BootScreen onFinish={showLockScreen} />
  if (screen === 'lock') {
    return <LockScreen onUnlock={() => setScreen('desktop')} />
  }
  return (
    <Suspense fallback={null}>
      <Desktop />
    </Suspense>
  )
}
