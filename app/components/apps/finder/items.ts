import { projects } from '@/app/data/projects'
import type { Folder } from '@/app/features/windows/folders'
import { iconSrc } from '@/app/utils/icons'
import { getHostname } from '@/app/utils/urls'
import { IconFolder, IconTrash, type TablerIcon } from '@tabler/icons-react'
import type { StaticImageData } from 'next/image'

export type FinderLocationId = 'projects' | 'trash'

export interface FinderItem {
  id: string
  name: string
  kind: string
  detail: string
  description: string
  icon: string
  thumbnail?: StaticImageData
  /** Set on projects, which open in Safari. */
  url?: string
  /** Set on items in the Trash, which opening puts back on the desktop. */
  folder?: Folder
}

export const locations: {
  id: FinderLocationId
  label: string
  icon: TablerIcon
  /** Heading of the list view column that shows `FinderItem.detail`. */
  detailLabel: string
}[] = [
  {
    id: 'projects',
    label: 'Projects',
    icon: IconFolder,
    detailLabel: 'Location',
  },
  {
    id: 'trash',
    label: 'Trash',
    icon: IconTrash,
    detailLabel: 'Source',
  },
]

export const getLocation = (id: FinderLocationId) =>
  locations.find((location) => location.id === id) ?? locations[0]

export const projectItems: FinderItem[] = projects.map((project) => ({
  id: `project-${project.id}`,
  name: project.title,
  kind: 'Web project',
  detail: getHostname(project.live_url),
  description: project.description,
  icon: iconSrc.finderFolder,
  thumbnail: project.thumbnail,
  url: project.live_url,
}))

export const toTrashItem = (folder: Folder): FinderItem => ({
  id: `trash-${folder.id}-${folder.name}`,
  name: folder.name,
  kind: 'Folder',
  detail: 'Desktop',
  description: `${folder.name} can be restored from Trash at any time.`,
  icon:
    folder.id === 'typing-master' ? iconSrc.typingMaster : iconSrc.finderFolder,
  folder,
})

export const filterItems = (items: FinderItem[], query: string) => {
  const normalizedQuery = query.trim().toLowerCase()

  return items.filter(({ description, detail, kind, name }) =>
    `${name} ${kind} ${detail} ${description}`
      .toLowerCase()
      .includes(normalizedQuery)
  )
}
