import { List } from '@/app/components/ui/list'
import { setBrightness } from '@/app/features/settings'
import { useDispatch, useSelector } from '@/app/store'
import { IconSun, IconSunFilled } from '@tabler/icons-react'
import { Slider } from 'glisse'
import { useTheme } from 'next-themes'
import { Choice } from './choice'
import { themes } from './themes'

export function AppearancePanel() {
  const dispatch = useDispatch()
  const { setTheme, theme = 'system' } = useTheme()
  const brightness = useSelector((state) => state.settings.brightness)

  return (
    <>
      <List header="Appearance">
        <div className="phone:gap-2 phone:px-3 phone:py-4 grid grid-cols-3 gap-3 p-3.5">
          {themes.map(({ id, label, previewClass }) => (
            <button
              aria-pressed={theme === id}
              className="phone:rounded-[18px] phone:py-2 phone:text-subhead focus-visible:outline-tint flex flex-col items-center gap-2 rounded-[10px] outline-offset-4 focus-visible:outline-2 active:opacity-60"
              key={id}
              onClick={() => setTheme(id)}
              type="button"
            >
              <span
                className={`phone:aspect-[9/17] phone:w-[58px] phone:gap-1.5 phone:rounded-[14px] phone:px-2 phone:pt-4 ring-separator flex aspect-[16/10] w-full flex-col gap-1 rounded-[10px] px-2.5 pt-3 ring-1 ${previewClass}`}
              >
                <span className="h-1.5 w-[45%] rounded-full bg-[#007aff]" />
                <span className="h-1.5 w-[70%] rounded-full bg-zinc-400/60" />
                <span className="h-1.5 w-[58%] rounded-full bg-zinc-400/60" />
              </span>
              {label}
              <Choice isSelected={theme === id} />
            </button>
          ))}
        </div>
      </List>
      <List header="Brightness">
        <div className="phone:min-h-[56px] phone:px-4 phone:[&_svg]:size-6 text-secondary flex min-h-11 items-center gap-3 px-3.5 [&_svg]:size-[18px] [&_svg]:shrink-0">
          <IconSun aria-hidden />
          <Slider
            aria-label="Brightness"
            onValueChange={(value) => dispatch(setBrightness(value))}
            value={brightness}
          />
          <IconSunFilled aria-hidden />
        </div>
      </List>
    </>
  )
}
