'use client'

import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
} from '@/app/components/ui/context-menu'
import { copyFolder } from '@/app/features/windows'
import type { Folder } from '@/app/features/windows/folders'
import type { MenuPosition } from '@/app/hooks/use-context-menu'
import { useDispatch } from '@/app/store'
import {
  IconCopy,
  IconFolderOpen,
  IconInfoCircle,
  IconLayoutGrid,
  IconPencil,
  IconShare,
  IconSparkles,
  IconTrash,
} from '@tabler/icons-react'

const iconProps = { 'aria-hidden': true, className: 'size-4', stroke: 1.8 }

/** The menu shown by a right-click on a desktop icon. */
export function IconMenu({
  folder,
  onDelete,
  onOpen,
  onRename,
  position,
}: {
  folder: Folder
  onDelete: () => void
  onOpen: () => void
  onRename: () => void
  position: MenuPosition
}) {
  const dispatch = useDispatch()

  return (
    <ContextMenu label={`${folder.name} context menu`} position={position}>
      <ContextMenuItem
        icon={<IconFolderOpen {...iconProps} />}
        label="Open"
        onClick={onOpen}
      />

      <ContextMenuSeparator />

      <ContextMenuItem
        icon={<IconTrash {...iconProps} />}
        label="Move to Trash"
        onClick={onDelete}
      />
      <ContextMenuItem
        disabled
        icon={<IconInfoCircle {...iconProps} />}
        label="Get Info"
        submenu
      />

      <ContextMenuSeparator />

      <ContextMenuItem
        icon={<IconPencil {...iconProps} />}
        label="Rename"
        onClick={onRename}
      />
      <ContextMenuItem
        disabled
        icon={<IconLayoutGrid {...iconProps} />}
        label="Use Stacks"
      />
      <ContextMenuItem
        icon={<IconCopy {...iconProps} />}
        label="Duplicate"
        onClick={() => dispatch(copyFolder({ ...folder, status: 'close' }))}
      />
      <ContextMenuItem
        disabled
        icon={<IconSparkles {...iconProps} />}
        label="Clean Up"
      />
      <ContextMenuItem
        disabled
        icon={<IconCopy {...iconProps} />}
        label="Copy"
        submenu
      />
      <ContextMenuItem
        disabled
        icon={<IconShare {...iconProps} />}
        label="Share"
        submenu
      />
    </ContextMenu>
  )
}
