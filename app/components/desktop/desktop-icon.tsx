'use client'

import { getApp } from '@/app/components/apps/registry'
import { Alert } from '@/app/components/ui/alert'
import { moveToTrash, openWindow } from '@/app/features/windows'
import type { Folder } from '@/app/features/windows/folders'
import { useClickOutside } from '@/app/hooks/use-click-outside'
import { useContextMenu } from '@/app/hooks/use-context-menu'
import { useDispatch } from '@/app/store'
import { Draggable } from '@/app/utils/gsap'
import Image from 'next/image'
import { memo, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconMenu } from './icon-menu'
import { RenameField } from './rename-field'

/** An app or folder on the desktop: draggable, renamable, with its own menu. */
export const DesktopIcon = memo(function DesktopIcon({
  folder,
}: {
  folder: Folder
}) {
  const { id, name } = folder
  const iconRef = useRef<HTMLDivElement>(null)
  const dispatch = useDispatch()
  const menu = useContextMenu()
  const [isSelected, setIsSelected] = useState(false)
  const [isRenaming, setIsRenaming] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const isHighlighted = isSelected || isRenaming || menu.position

  useEffect(() => {
    // Dragging would stop the pointer from placing the text cursor.
    if (isRenaming) return

    const [draggable] = Draggable.create(iconRef.current, {
      allowContextMenu: true,
      bounds: 'body',
      dragClickables: false,
      force3D: false,
      type: 'x,y',
      zIndexBoost: false,
    })
    return () => {
      draggable.kill()
    }
  }, [isRenaming])

  useClickOutside(() => setIsSelected(false), iconRef)

  const open = () => dispatch(openWindow(id))

  return (
    <>
      <div
        className={`cursor-custom-auto! flex w-28 flex-col items-center border p-4 ${
          isHighlighted
            ? 'border-[#18779fe0] bg-[#18779f63]'
            : 'border-transparent'
        }`}
        onClick={() => setIsSelected(true)}
        onContextMenu={menu.open}
        onDoubleClick={open}
        ref={iconRef}
      >
        <FolderImage id={id} />
        {isRenaming ? (
          <RenameField name={name} onClose={() => setIsRenaming(false)} />
        ) : (
          <p
            className="line-clamp-2 w-full text-center"
            onClick={() => {
              if (isSelected) setIsRenaming(true)
            }}
          >
            {name}
          </p>
        )}
      </div>
      {menu.position && (
        <IconMenu
          folder={folder}
          onDelete={() => setIsConfirmingDelete(true)}
          onOpen={open}
          onRename={() => setIsRenaming(true)}
          position={menu.position}
        />
      )}
      {isConfirmingDelete &&
        createPortal(
          <Alert
            message={`${name} will be moved to Trash. \n You can restore later`}
            onClose={() => setIsConfirmingDelete(false)}
            onConfirm={() => dispatch(moveToTrash(folder))}
          />,
          document.getElementById('modal')!
        )}
    </>
  )
})

function FolderImage({ id }: { id: string }) {
  const size = id === 'typing-master' ? 50 : 54

  return (
    <Image
      alt=""
      className="object-contain object-center"
      height={size}
      src={getApp(id).icon}
      width={size}
    />
  )
}
