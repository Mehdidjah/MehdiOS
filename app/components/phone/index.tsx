'use client'

import { BrightnessOverlay } from '@/app/components/ui/brightness-overlay'
import { useMusicSync } from '@/app/hooks/use-music-sync'
import { useEffect, useRef, useState } from 'react'
import { preloadPhoneApps } from './apps'
import { ControlCenter } from './control-center'
import { LockScreen } from './lock-screen'
import { Springboard } from './springboard'
import { useKeyboardFit } from './use-keyboard-fit'

/** MehdiOS on a phone: the iPhone to the Mac of the desktop version. */
export function Phone({
  isLocked,
  onLock,
  onUnlock,
}: {
  isLocked: boolean
  onLock: () => void
  onUnlock: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [isControlCenterOpen, setIsControlCenterOpen] = useState(false)

  useMusicSync()
  useKeyboardFit(ref)
  useEffect(preloadPhoneApps, [])

  return (
    <div
      className="font-apple [container-type:size] fixed inset-x-0 top-0 h-full touch-manipulation overflow-hidden text-[17px]"
      data-phone
      ref={ref}
    >
      <Springboard
        isInert={isLocked || isControlCenterOpen}
        onOpenControlCenter={() => setIsControlCenterOpen(true)}
      />
      {isControlCenterOpen && (
        <ControlCenter
          onClose={() => setIsControlCenterOpen(false)}
          onLock={() => {
            setIsControlCenterOpen(false)
            onLock()
          }}
        />
      )}
      {isLocked && <LockScreen onUnlock={onUnlock} />}
      <BrightnessOverlay />
    </div>
  )
}
