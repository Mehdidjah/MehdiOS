import { useCallback, useState } from 'react'

const FEEDBACK_MS = 2000

const copyWithTextArea = (text: string) => {
  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.position = 'fixed'
  textArea.style.opacity = '0'
  document.body.append(textArea)
  textArea.select()

  const isCopied = document.execCommand('copy')
  textArea.remove()
  return isCopied
}

/** Copies text to the clipboard. `isCopied` stays true for two seconds. */
export function useCopy() {
  const [isCopied, setIsCopied] = useState(false)

  const copy = useCallback(async (text: string) => {
    if (!text) return

    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text)
      else if (!copyWithTextArea(text)) return

      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), FEEDBACK_MS)
    } catch (error) {
      console.error('Failed to copy text:', error)
    }
  }, [])

  return { copy, isCopied }
}
