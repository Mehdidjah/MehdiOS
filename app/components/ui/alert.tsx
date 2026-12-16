'use client'

import { iconSrc } from '@/app/utils/icons'
import { Button, Dialog } from 'glisse'
import Image from 'next/image'

/** A confirmation dialog in the middle of the screen. */
export function Alert({
  isOpen,
  message,
  onClose,
  onConfirm,
}: {
  isOpen: boolean
  message: string
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <Dialog
      actions={
        <>
          <Button onClick={onClose} size="md">
            Cancel
          </Button>
          <Button onClick={onConfirm} size="md" variant="filled">
            Confirm
          </Button>
        </>
      }
      className="font-apple text-center"
      description={<span className="whitespace-pre-line">{message}</span>}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      open={isOpen}
      title={
        <>
          <Image
            alt=""
            className="mx-auto mb-2"
            height={56}
            src={iconSrc.finder}
            width={56}
          />
          Are you sure?
        </>
      }
    />
  )
}
