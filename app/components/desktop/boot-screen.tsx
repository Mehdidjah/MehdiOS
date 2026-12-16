'use client'

import { useEffect, useEffectEvent, useRef } from 'react'
import { FaApple } from 'react-icons/fa'

/** The black startup screen. Calls `onFinish` once its progress bar is full. */
export function BootScreen({ onFinish }: { onFinish: () => void }) {
  const progressRef = useRef<HTMLDivElement>(null)

  const finish = useEffectEvent(onFinish)

  useEffect(() => {
    const animation = progressRef.current?.animate(
      { width: ['0%', '100%'] },
      { duration: 800, easing: 'ease-out', fill: 'forwards' }
    )
    animation?.addEventListener('finish', () => finish())
    return () => animation?.cancel()
  }, [])

  return (
    <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center gap-5 overflow-x-hidden bg-black">
      <FaApple className="text-6xl text-white sm:text-8xl" />
      <div className="h-[5px] w-36 rounded-full bg-[#414141] sm:w-44">
        <div className="h-full w-0 rounded-full bg-white" ref={progressRef} />
      </div>
    </div>
  )
}
