import { author } from '@/app/data/author'
import { projects } from '@/app/data/projects'
import { navigate } from '@/app/features/chrome'
import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { useDispatch } from '@/app/store'
import { getHostname } from '@/app/utils/urls'
import { IconShieldCheck } from '@tabler/icons-react'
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
      <h2 className="mb-3 text-[15px] font-semibold drop-shadow">{title}</h2>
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
          <div className="flex flex-wrap gap-x-4 gap-y-3">
            {favorites.map(({ thumbnail, title, url }) => (
              <button
                className="group flex w-[62px] flex-col items-center gap-1.5"
                key={url}
                onClick={() => dispatch(navigate({ title, url }))}
                type="button"
              >
                <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/[0.16] shadow-[0_4px_14px_rgba(0,0,0,0.32)] transition group-hover:-translate-y-0.5 group-hover:bg-white/[0.26]">
                  {thumbnail ? (
                    <Image
                      alt=""
                      className="object-cover"
                      fill
                      sizes="44px"
                      src={thumbnail}
                    />
                  ) : (
                    <span className="text-lg font-semibold text-white/85">
                      {title.slice(0, 1)}
                    </span>
                  )}
                </span>
                <span className="w-full truncate text-center text-[10px] font-medium text-white/90 drop-shadow">
                  {title}
                </span>
              </button>
            ))}
          </div>
        </StartPageSection>

        <StartPageSection title="Privacy Report">
          <div className="flex items-center gap-3 rounded-[13px] border border-white/[0.14] bg-[rgba(40,40,46,0.62)] px-4 py-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.2)] backdrop-blur-[20px]">
            <IconShieldCheck
              className="size-5 shrink-0 text-white/55"
              stroke={1.7}
            />
            <p className="text-[12.5px] leading-5 text-white/70">
              MehdiOS keeps browsing inside this window. Sites are loaded
              through its browser proxy, and this start page does not claim
              tracker blocking or IP masking.
            </p>
          </div>
        </StartPageSection>

        <StartPageSection title="Continue exploring">
          <div className="grid gap-2 sm:grid-cols-2">
            {projectShortcuts.map(({ title, url }) => (
              <button
                className="rounded-[10px] border border-white/[0.12] bg-[rgba(40,40,46,0.6)] px-3 py-2.5 text-left shadow-[0_1px_4px_rgba(0,0,0,0.18)] backdrop-blur-[16px] transition hover:-translate-y-0.5 hover:bg-[rgba(55,55,62,0.78)]"
                key={url}
                onClick={() => dispatch(navigate({ title, url }))}
                type="button"
              >
                <p className="truncate text-[12px] font-medium text-white/85">
                  {title}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-white/50">
                  {getHostname(url)}
                </p>
              </button>
            ))}
          </div>
        </StartPageSection>
      </div>
    </div>
  )
}
