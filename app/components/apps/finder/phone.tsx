'use client'

import { AppIcon } from '@/app/components/phone/app-icon'
import { List, Row } from '@/app/components/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { type Project, projects } from '@/app/data/projects'
import { openPage } from '@/app/features/chrome'
import { showProject } from '@/app/features/projects'
import { openWindow } from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import { getHostname } from '@/app/utils/urls'
import { IconBrandGithub, IconWorld } from '@tabler/icons-react'
import Image from 'next/image'

/** Every project as a card, and a page with its details and links. */
export function PhoneProjects() {
  const dispatch = useDispatch()
  const openId = useSelector((state) => state.projects.openId)
  const project = projects.find(({ id }) => id === openId)

  return (
    <NavStack
      onBack={() => dispatch(showProject(null))}
      pages={[
        {
          key: 'projects',
          content: (
            <ProjectCards onSelect={({ id }) => dispatch(showProject(id))} />
          ),
        },
        ...(project
          ? [
              {
                key: `project-${project.id}`,
                content: <ProjectDetails project={project} />,
              },
            ]
          : []),
      ]}
    />
  )
}

function ProjectPicture({
  project,
  sizes,
}: {
  project: Project
  sizes: string
}) {
  return (
    <span className="bg-pressed relative block aspect-[16/10] w-full overflow-hidden">
      <Image
        alt=""
        className="object-cover object-top outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        draggable={false}
        fill
        sizes={sizes}
        src={project.thumbnail}
      />
    </span>
  )
}

function ProjectCards({ onSelect }: { onSelect: (project: Project) => void }) {
  return (
    <Screen titlePlace="large" title="Projects">
      <ul className="grid gap-4 pt-1 landscape:grid-cols-2">
        {projects.map((project) => (
          <li key={project.id}>
            <button
              className="bg-cell focus-visible:outline-tint block w-full overflow-hidden rounded-[26px] text-left outline-offset-2 transition-[scale] duration-150 ease-out focus-visible:outline-2 motion-safe:active:scale-[0.98]"
              onClick={() => onSelect(project)}
              type="button"
            >
              <ProjectPicture
                project={project}
                sizes="(max-width: 480px) 92vw, 440px"
              />
              <span className="block px-4 pt-3 pb-4">
                <span className="text-headline block truncate leading-6 font-semibold">
                  {project.title}
                </span>
                <span className="text-subhead text-secondary mt-1 line-clamp-2 leading-5">
                  {project.description}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Screen>
  )
}

function ProjectDetails({ project }: { project: Project }) {
  const dispatch = useDispatch()
  const { description, github, live_url: url, title } = project

  const openInSafari = () => {
    dispatch(openPage({ title, url }))
    dispatch(openWindow('chrome'))
  }

  return (
    <Screen title={title} titlePlace="content">
      <div className="overflow-hidden rounded-[26px]">
        <ProjectPicture
          project={project}
          sizes="(max-width: 480px) 92vw, 880px"
        />
      </div>
      <h1 className="pt-5 text-[28px] leading-[34px] font-bold">{title}</h1>
      <p className="text-body text-secondary pt-2 pb-7 leading-6 select-text">
        {description}
      </p>
      <List>
        <Row
          detail={getHostname(url)}
          label="Open in Safari"
          leading={
            <span className="block w-[30px]">
              <AppIcon id="chrome" />
            </span>
          }
          onPress={openInSafari}
        />
        <Row
          detail="In a new browser tab"
          href={url}
          label="Visit Website"
          leading={
            <IconWorld
              aria-hidden
              className="text-tint size-[30px]"
              stroke={1.6}
            />
          }
        />
        {github && (
          <Row
            detail="Source code"
            href={github}
            label="GitHub"
            leading={
              <IconBrandGithub
                aria-hidden
                className="size-[30px]"
                stroke={1.6}
              />
            }
          />
        )}
      </List>
    </Screen>
  )
}
