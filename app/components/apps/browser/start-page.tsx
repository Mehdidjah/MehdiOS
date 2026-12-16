import { author } from '@/app/data/author'
import { projects } from '@/app/data/projects'
import { navigate } from '@/app/features/chrome'
import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { useDispatch } from '@/app/store'
import { getHostname } from '@/app/utils/urls'
import { IconShieldCheck } from '@tabler/icons-react'
import { Glass } from 'glisse'
import Image, { type StaticImageData } from 'next/image'
import type { ReactNode } from 'react'

interface Shortcut {
  title: string
  url: string
  thumbnail?: StaticImageData
}

const projectShortcuts: Shortcut[] = projects.map(
  ({ live_url, thumbnail, title }) => ({ title, url: live_url, thumbnail })
)

const favorites: Shortcut[] = [
  { title: 'Apple', url: 'https://apple.com' },
  { title: 'GitHub', url: author.github },
  ...projectShortcuts,
]

function StartPageSection({
  children,
  title,
}: {
  children: ReactNode
  title: string
}) {
  return (
    <section aria-label={title}>
      <h2 className="phone:text-[20px] mb-3 text-[15px] font-semibold drop-shadow">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function StartPage() {
  const dispatch = useDispatch()
  const wallpaper = useWallpaper()

  return (
    <div
      className="relative h-full [scrollbar-width:none] overflow-auto bg-cover bg-center [&::-webkit-scrollbar]:hidden"
      style={{ backgroundImage: `url(${wallpaper.src})` }}
    >
      <div className="absolute inset-0 bg-black/[0.42] backdrop-blur-[3px]" />
      <div className="relative mx-auto flex w-full max-w-[760px] flex-col gap-5 px-5 py-5 text-white sm:px-8">
        <StartPageSection title="Favorites">
          <div className="phone:grid phone:grid-cols-4 landscape:phone:grid-cols-6 flex flex-wrap gap-x-4 gap-y-3">
            {favorites.map(({ thumbnail, title, url }) => (
              <button
                className="group phone:w-full flex w-[62px] flex-col items-center gap-1.5"
                key={url}
                onClick={() => dispatch(navigate({ title, url }))}
                type="button"
              >
                <span className="phone:size-[60px] relative flex size-11 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/[0.16] shadow-[0_4px_14px_rgba(0,0,0,0.32)] transition group-hover:-translate-y-0.5 group-hover:bg-white/[0.26]">
                  {thumbnail ? (
                    <Image
                      alt=""
                      className="object-cover"
                      fill
                      sizes="60px"
                      src={thumbnail}
                    />
                  ) : (
                    <span className="text-lg font-semibold text-white/85">
                      {title.slice(0, 1)}
                    </span>
                  )}
                </span>
                <span className="phone:text-[12px] w-full truncate text-center text-[10px] font-medium text-white/90 drop-shadow">
                  {title}
                </span>
              </button>
            ))}
          </div>
        </StartPageSection>

        <StartPageSection title="Privacy Report">
          <Glass
            className="flex items-center gap-3 rounded-[18px] px-4 py-3.5"
            variant="regular"
          >
            <IconShieldCheck
              className="size-5 shrink-0 text-white/55"
              stroke={1.7}
            />
            <p className="phone:text-[15px] phone:text-white/85 text-[12.5px] leading-5 text-white/70">
              MehdiOS keeps browsing inside this window. Sites are loaded
              through its browser proxy, and this start page does not claim
              tracker blocking or IP masking.
            </p>
          </Glass>
        </StartPageSection>

        <StartPageSection title="Continue exploring">
          <div className="grid gap-2 sm:grid-cols-2">
            {projectShortcuts.map(({ title, url }) => (
              <Glass
                className="rounded-[18px]"
                interactive
                key={url}
                variant="regular"
              >
                <button
                  className="w-full rounded-[18px] px-3.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-(--lg-ring)"
                  onClick={() => dispatch(navigate({ title, url }))}
                  type="button"
                >
                  <p className="phone:text-[17px] truncate text-[12px] font-medium text-white/85">
                    {title}
                  </p>
                  <p className="phone:text-[13px] phone:text-white/75 mt-0.5 truncate text-[11px] text-white/60">
                    {getHostname(url)}
                  </p>
                </button>
              </Glass>
            ))}
          </div>
        </StartPageSection>
      </div>
    </div>
  )
}
