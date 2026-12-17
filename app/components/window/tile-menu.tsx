import { Glass } from 'glisse'
import { useWindow } from './window-context'
import type { TileArea } from './window-motion'

const tiles: { area: TileArea; label: string; fillClass: string }[] = [
  { area: 'left', label: 'Left half', fillClass: 'right-1/2' },
  { area: 'right', label: 'Right half', fillClass: 'left-1/2' },
  { area: 'top', label: 'Top half', fillClass: 'bottom-1/2' },
  { area: 'bottom', label: 'Bottom half', fillClass: 'top-1/2' },
]

const buttonClass =
  'rounded-[10px] transition-[background-color] duration-150 hover:bg-(--lg-hover) focus-visible:outline-2 focus-visible:outline-(--lg-ring)'

/** Ways to place the window. It opens while the green button is hovered. */
export function TileMenu() {
  const { isFullscreen, tile, toggleFullscreen } = useWindow()

  return (
    <div className="invisible absolute top-full -left-3 pt-3 transition-[visibility] delay-200 group-hover/zoom:visible group-has-focus-visible/zoom:visible">
      <Glass
        className="w-52 rounded-[18px] p-2 text-(--lg-foreground)"
        variant="regular"
      >
        <p className="text-caption px-2 pt-1 pb-1.5 font-semibold text-(--lg-muted)">
          Move &amp; Resize
        </p>
        <div className="grid grid-cols-4">
          {tiles.map(({ area, fillClass, label }) => (
            <button
              aria-label={label}
              className={`flex h-9 items-center justify-center ${buttonClass}`}
              key={area}
              onClick={() => tile(area)}
              title={label}
              type="button"
            >
              <span className="relative h-5 w-7 rounded-[5px] border-[1.5px] border-current">
                <span
                  className={`absolute inset-0.5 rounded-[2px] bg-current ${fillClass}`}
                />
              </span>
            </button>
          ))}
        </div>
        <div className="mx-2 my-1.5 h-px bg-(--lg-separator)" />
        <button
          className={`text-body w-full px-2 py-1.5 text-left ${buttonClass}`}
          onClick={toggleFullscreen}
          type="button"
        >
          {isFullscreen ? 'Exit Full Screen' : 'Fill the Screen'}
        </button>
      </Glass>
    </div>
  )
}
