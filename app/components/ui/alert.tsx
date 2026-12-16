import { iconSrc } from '@/app/utils/icons'
import Image from 'next/image'

/** A confirmation dialog in the middle of the screen. */
export function Alert({
  message,
  onClose,
  onConfirm,
}: {
  message: string
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="fixed top-1/2 left-1/2 z-9999 flex w-full max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-lg border border-[#444444] bg-[#353535ce] p-8 text-[#e6e6e6] backdrop-blur-sm">
      <Image alt="" height={70} src={iconSrc.finder} width={70} />
      <h2 className="text-3xl font-medium">Are you sure?</h2>
      <p className="my-4 text-center whitespace-pre-line">{message}</p>
      <div className="grid w-full grid-cols-2 gap-4">
        <button
          className="w-full rounded-sm bg-[#1564D9] py-1 text-base font-medium text-white"
          onClick={onClose}
          type="button"
        >
          Cancel
        </button>
        <button
          className="w-full rounded-sm bg-[#697073] py-1 text-base font-medium text-white"
          onClick={onConfirm}
          type="button"
        >
          Confirm
        </button>
      </div>
    </div>
  )
}
