import { ScrollView } from '@/app/components/ui/scroll-view'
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
    <section>
      <h2 className="phone:pb-3 text-headline pb-2.5 font-bold">{title}</h2>
      {children}
    </section>
  )
}

/** Favorites and projects, over the wallpaper. */
export function StartPage() {
  const dispatch = useDispatch()
  const wallpaper = useWallpaper()

  return (
    // The bars get no veil here, only the blur of it.
    <div className="relative flex min-h-0 flex-1 [--secondary:#4b4b50] [--veil-color:transparent] dark:[--secondary:#c4c4ca]">
      <div className="absolute inset-0 overflow-hidden">
        <Image
          alt=""
          className="scale-110 object-cover blur-[18px]"
          draggable={false}
          fill
          sizes="50vw"
          src={wallpaper}
        />
        <div className="bg-background/72 absolute inset-0" />
      </div>
      <ScrollView className="phone:px-4 phone:pb-(--foot) px-6 pb-6">
        <div className="phone:gap-7 phone:pt-2 mx-auto flex max-w-[760px] flex-col gap-6 pt-4">
          <StartPageSection title="Favorites">
            <div className="phone:grid-cols-4 phone:gap-y-4 phone:landscape:grid-cols-7 grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-x-3 gap-y-3">
              {favorites.map(({ thumbnail, title, url }) => (
                <button
                  className="group flex min-w-0 flex-col items-center gap-1.5 outline-none"
                  key={url}
                  onClick={() => dispatch(navigate({ title, url }))}
                  type="button"
                >
                  <span className="phone:size-[60px] phone:rounded-[16px] bg-cell text-title text-secondary group-focus-visible:outline-tint relative flex size-14 items-center justify-center overflow-hidden rounded-[14px] font-semibold shadow-[0_2px_8px_rgb(0_0_0/0.14)] transition-[scale] duration-150 ease-out group-focus-visible:outline-2 motion-safe:group-active:scale-[0.96]">
                    {thumbnail ? (
                      <Image
                        alt=""
                        className="object-cover"
                        draggable={false}
                        fill
                        sizes="60px"
                        src={thumbnail}
                      />
                    ) : (
                      title.charAt(0)
                    )}
                  </span>
                  <span className="phone:text-[12px] text-caption w-full truncate text-center font-medium">
                    {title}
                  </span>
                </button>
              ))}
            </div>
          </StartPageSection>

          <StartPageSection title="Projects">
            <div className="phone:grid-cols-1 phone:landscape:grid-cols-2 phone:gap-4 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
              {projectShortcuts.map(({ thumbnail, title, url }) => (
                <button
                  className="phone:rounded-[22px] bg-cell focus-visible:outline-tint overflow-hidden rounded-[14px] text-left shadow-[0_2px_8px_rgb(0_0_0/0.1)] transition-[scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:active:scale-[0.98]"
                  key={url}
                  onClick={() => dispatch(navigate({ title, url }))}
                  type="button"
                >
                  {thumbnail && (
                    <span className="relative block aspect-[16/9]">
                      <Image
                        alt=""
                        className="object-cover"
                        draggable={false}
                        fill
                        sizes="(max-width: 767px) 100vw, 260px"
                        src={thumbnail}
                      />
                    </span>
                  )}
                  <span className="phone:px-4 phone:py-3 block px-3 py-2">
                    <span className="block truncate font-semibold">
                      {title}
                    </span>
                    <span className="text-caption text-secondary block truncate">
                      {getHostname(url)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </StartPageSection>

          <StartPageSection title="Privacy Report">
            <div className="phone:rounded-[22px] phone:p-4 bg-cell text-secondary flex items-center gap-3 rounded-[14px] px-4 py-3">
              <IconShieldCheck
                aria-hidden
                className="text-tint size-6 shrink-0"
                stroke={1.7}
              />
              <p className="phone:text-subhead text-body text-pretty">
                MehdiOS keeps browsing inside this window. Sites are loaded
                through its browser proxy, and this start page does not claim
                tracker blocking or IP masking.
              </p>
            </div>
          </StartPageSection>
        </div>
      </ScrollView>
    </div>
  )
}
