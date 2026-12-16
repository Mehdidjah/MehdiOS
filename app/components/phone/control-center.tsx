'use client'

import { setBrightness, setVolume } from '@/app/features/settings'
import { openWindow } from '@/app/features/windows'
import { useBackLayer } from '@/app/hooks/use-back-layer'
import { useDrag } from '@/app/hooks/use-drag'
import { useDispatch, useSelector } from '@/app/store'
import { canSetVolume } from '@/app/utils/music-player'
import {
  IconCalculator,
  IconLock,
  IconMoonFilled,
  IconSettings,
  IconSunFilled,
} from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import { FaBluetoothB, FaWifi } from 'react-icons/fa'
import { HiMiniSpeakerWave, HiMiniSpeakerXMark } from 'react-icons/hi2'
import { IoIosMoon } from 'react-icons/io'
import { LargeSunIcon, SmallSunIcon } from '../top-bar/control-center/icons'
import { MusicTile } from '../top-bar/control-center/music-tile'
import {
  RoundButton,
  SliderTile,
  ToggleTile,
} from '../top-bar/control-center/tiles'

const CLOSE_DISTANCE = 40

/** The controls behind the top right corner of the screen. */
export function ControlCenter({
  onClose,
  onLock,
}: {
  onClose: () => void
  onLock: () => void
}) {
  const dispatch = useDispatch()
  const { resolvedTheme, setTheme } = useTheme()
  const brightness = useSelector((state) => state.settings.brightness)
  const volume = useSelector((state) => state.settings.volume)
  const [isClosing, setIsClosing] = useState(false)
  const [hasVolume] = useState(canSetVolume)
  const [enabled, setEnabled] = useState({
    wifi: true,
    bluetooth: true,
    focus: false,
  })
  const isDark = resolvedTheme === 'dark'

  const close = () => setIsClosing(true)
  const toggle = (control: keyof typeof enabled) => () =>
    setEnabled({ ...enabled, [control]: !enabled[control] })
  const open = (id: string) => () => {
    dispatch(openWindow(id))
    close()
  }

  useBackLayer({ goBack: close, level: 3, steps: isClosing ? 0 : 1 })

  const dragHandlers = useDrag({
    onEnd: ({ y }, isCancelled) => {
      if (!isCancelled && y < -CLOSE_DISTANCE) close()
    },
  })

  return (
    <div
      aria-label="Control Center"
      aria-modal
      className="wallpaper-glass absolute inset-0 z-40 text-white"
      data-theme="dark"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close()
      }}
      role="dialog"
    >
      <button
        aria-label="Close Control Center"
        autoFocus
        className={`absolute inset-0 size-full touch-none bg-black/45 backdrop-blur-2xl outline-none ${
          isClosing ? 'animate-fade-out' : 'animate-fade-in'
        }`}
        onAnimationEnd={() => {
          if (isClosing) onClose()
        }}
        onClick={close}
        type="button"
        {...dragHandlers}
      />
      <div
        className={`pointer-events-none relative mx-auto grid max-h-full max-w-[380px] scrollbar-none auto-rows-[74px] grid-cols-4 gap-3.5 overflow-y-auto px-6 pt-[calc(var(--ios-top)+12px)] pb-8 *:pointer-events-auto [&>.lg-button_svg]:size-7! ${
          isClosing ? '*:animate-fade-out' : '*:animate-fade-in'
        }`}
      >
        <ToggleTile
          icon={<FaWifi className="text-[18px]" />}
          isActive={enabled.wifi}
          onClick={toggle('wifi')}
          subtitle={enabled.wifi ? 'Home' : 'Off'}
          title="Wi-Fi"
        />
        <MusicTile
          className="col-span-2 col-start-3 row-span-2 row-start-1"
          onOpen={open('music')}
        />
        <ToggleTile
          icon={<FaBluetoothB className="text-[19px]" />}
          isActive={enabled.bluetooth}
          onClick={toggle('bluetooth')}
          subtitle={enabled.bluetooth ? 'On' : 'Off'}
          title="Bluetooth"
        />
        <ToggleTile
          activeClass="bg-[rgba(255,140,0,0.5)] text-white"
          icon={<IoIosMoon className="text-[18px]" />}
          isActive={enabled.focus}
          onClick={toggle('focus')}
          subtitle={enabled.focus ? 'On' : 'Off'}
          title="Focus"
        />
        <RoundButton
          icon={isDark ? <IconMoonFilled /> : <IconSunFilled />}
          isActive={isDark}
          label="Dark Mode"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        />
        <RoundButton icon={<IconLock />} label="Lock Screen" onClick={onLock} />
        <SliderTile
          label="Display"
          leading={<SmallSunIcon className="size-4" />}
          onChange={(value) => dispatch(setBrightness(value))}
          trailing={<LargeSunIcon className="size-4" />}
          value={brightness}
        />
        {hasVolume && (
          <SliderTile
            label="Sound"
            leading={<HiMiniSpeakerXMark className="text-[16px]" />}
            onChange={(value) => dispatch(setVolume(value))}
            trailing={<HiMiniSpeakerWave className="text-[16px]" />}
            value={volume}
          />
        )}
        <RoundButton
          icon={<IconCalculator />}
          label="Calculator"
          onClick={open('calculator')}
        />
        <RoundButton
          icon={<IconSettings />}
          label="Settings"
          onClick={open('settings')}
        />
      </div>
    </div>
  )
}
