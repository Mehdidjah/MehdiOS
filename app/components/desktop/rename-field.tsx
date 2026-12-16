import { renameFolder } from '@/app/features/windows'
import { useClickOutside } from '@/app/hooks/use-click-outside'
import { useDispatch } from '@/app/store'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

const fitToContent = (textArea: HTMLTextAreaElement) => {
  textArea.style.height = 'auto'
  textArea.style.height = `${textArea.scrollHeight}px`
}

/** Edits a folder name in place. Enter or a click elsewhere saves it. */
export function RenameField({
  name,
  onClose,
}: {
  name: string
  onClose: () => void
}) {
  const [newName, setNewName] = useState(name)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const dispatch = useDispatch()

  useEffect(() => {
    const input = inputRef.current
    if (!input) return

    fitToContent(input)
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
  }, [])

  const save = () => {
    if (newName) dispatch(renameFolder({ name, newName }))
    onClose()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      save()
    }
  }

  useClickOutside(save, inputRef)

  return (
    <div
      className="flex w-full justify-center"
      onDoubleClick={(event) => event.stopPropagation()}
    >
      <textarea
        aria-label="Folder name"
        className="max-h-40 max-w-full resize-none bg-[#1a1a1a] text-center text-white focus:outline-hidden"
        onChange={(event) => {
          setNewName(event.target.value)
          fitToContent(event.target)
        }}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        rows={1}
        style={{ width: `${Math.max(2, newName.length)}ch` }}
        value={newName}
      />
    </div>
  )
}
