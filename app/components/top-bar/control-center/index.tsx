'use client'

import { LiquidGlassStudio } from '@/app/components/ui/liquid-glass-studio'
import { setBrightness, setVolume } from '@/app/features/settings'
import { useClickOutside } from '@/app/hooks/use-click-outside'
import { useDispatch, useSelector } from '@/app/store'
import { IconCast } from '@tabler/icons-react'
import { useRef, useState } from 'react'
import { FaBluetoothB, FaWifi } from 'react-icons/fa'
import { HiMiniSpeakerWave, HiMiniSpeakerXMark } from 'react-icons/hi2'
import { IoIosMoon } from 'react-icons/io'
import {
  IoCalculatorOutline,
  IoCameraOutline,
  IoColorPaletteOutline,
  IoPowerOutline,
} from 'react-icons/io5'
import {
  ControlCenterIcon,
  DoubleRectangleIcon,
  LargeSunIcon,
  SmallSunIcon,
} from './icons'
import { MusicTile } from './music-tile'
import { RoundButton, SliderTile, ToggleTile } from './tiles'

/** The button in the menu bar and the panel of controls it opens. */
export function ControlCenter() {
  const [status, setStatus] = useState<'closed' | 'open' | 'closing'>('closed')
  const containerRef = useRef<HTMLDivElement>(null)
  const isOpen = status === 'open'

  const close = () => {
    if (isOpen) setStatus('closing')
  }

  useClickOutside(close, containerRef)

  return (
    <div ref={containerRef}>
      <button
        aria-expanded={isOpen}
        aria-label="Open control center"
        className={`flex size-[22px] items-center justify-center transition hover:text-white active:scale-[0.98] ${
          isOpen ? 'text-white' : 'text-white/82'
        }`}
        onClick={() => (isOpen ? close() : setStatus('open'))}
        type="button"
      >
        <ControlCenterIcon className="size-3.5 fill-white/92" />
      </button>
      {status !== 'closed' && (
        <div
          className={`fixed top-7 right-2 z-[3100] w-[351px] max-w-[calc(100vw-0.75rem)] text-white ${
            isOpen ? 'animate-panel-in' : 'animate-panel-out'
          }`}
          onAnimationEnd={() => {
            if (status === 'closing') setStatus('closed')
          }}
        >
          <LiquidGlassStudio bleed={56}>
            <div className="max-h-[calc(100dvh-44px)] overflow-y-auto p-[6.5px]">
              <Controls />
            </div>
          </LiquidGlassStudio>
        </div>
      )}
    </div>
  )
}

function Controls() {
  const dispatch = useDispatch()
  const brightness = useSelector((state) => state.settings.brightness)
  const volume = useSelector((state) => state.settings.volume)
  const [enabled, setEnabled] = useState({
    wifi: true,
    bluetooth: true,
    focus: false,
    mirroring: false,
    duplicate: false,
  })

  const toggle = (control: keyof typeof enabled) => () =>
    setEnabled({ ...enabled, [control]: !enabled[control] })

  return (
    <div className="grid grid-cols-4 grid-rows-[74px_74px_74px_74px_74px_74px_28px] gap-[14px]">
      <ToggleTile
        icon={<FaWifi className="text-[18px]" />}
        isActive={enabled.wifi}
        onClick={toggle('wifi')}
        subtitle={enabled.wifi ? 'Home' : 'Off'}
        title="Wi-Fi"
      />
      <MusicTile className="col-span-2 col-start-3 row-span-2 row-start-1" />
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
        isActive={enabled.mirroring}
        label="Screen mirroring"
        onClick={toggle('mirroring')}
      >
        <IconCast className="size-5" stroke={1.8} />
      </RoundButton>
      <RoundButton
        isActive={enabled.duplicate}
        label="Duplicate display"
        onClick={toggle('duplicate')}
      >
        <DoubleRectangleIcon className="size-5" />
      </RoundButton>
      <SliderTile
        label="Display"
        leading={<SmallSunIcon className="size-4" />}
        onChange={(value) => dispatch(setBrightness(value))}
        trailing={<LargeSunIcon className="size-4" />}
        value={brightness}
      />
      <SliderTile
        label="Sound"
        leading={
          volume > 0 ? (
            <HiMiniSpeakerWave className="text-[16px]" />
          ) : (
            <HiMiniSpeakerXMark className="text-[16px]" />
          )
        }
        onChange={(value) => dispatch(setVolume(value))}
        trailing={<IconCast className="size-4" stroke={1.8} />}
        value={volume}
      />
      <RoundButton label="Appearance">
        <IoColorPaletteOutline className="text-[18px]" />
      </RoundButton>
      <RoundButton label="Calculator">
        <IoCalculatorOutline className="text-[18px]" />
      </RoundButton>
      <RoundButton label="Power">
        <IoPowerOutline className="text-[18px]" />
      </RoundButton>
      <RoundButton label="Camera">
        <IoCameraOutline className="text-[18px]" />
      </RoundButton>
      <button
        className="glass-tile col-span-4 h-[28px] w-[111px] justify-self-center rounded-full text-[12px] font-medium text-white/85 transition hover:bg-white/[0.08]"
        data-liquid-glass
        type="button"
      >
        Edit Controls
      </button>
    </div>
  )
}
