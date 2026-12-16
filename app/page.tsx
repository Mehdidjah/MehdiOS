'use client'

import { lazy, Suspense, useEffect, useState } from 'react'
import { BootScreen } from './components/desktop/boot-screen'
import { isPhone, useIsPhone } from './hooks/use-is-phone'

const loadDesktop = async () => ({
  default: (await import('./components/desktop')).Desktop,
})
const loadPhone = async () => ({
  default: (await import('./components/phone')).Phone,
})

const Desktop = lazy(loadDesktop)
const Phone = lazy(loadPhone)

/** Only the version that fits the screen is downloaded. */
const loadShell = () => (isPhone() ? loadPhone() : loadDesktop())

/** macOS on computers and tablets, and iOS on phones. */
export default function Home() {
  const [screen, setScreen] = useState<'boot' | 'lock' | 'unlocked'>('boot')
  const Shell = useIsPhone() ? Phone : Desktop

  useEffect(() => {
    void loadShell()
  }, [])

  const finishBoot = async () => {
    await loadShell()
    setScreen('lock')
  }

  if (screen === 'boot') return <BootScreen onFinish={finishBoot} />
  return (
    <Suspense fallback={<div className="fixed inset-0 z-9999 bg-black" />}>
      <Shell
        isLocked={screen === 'lock'}
        onLock={() => setScreen('lock')}
        onUnlock={() => setScreen('unlocked')}
      />
    </Suspense>
  )
}
