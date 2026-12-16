'use client'

import { runNode, runPrompt, type TerminalMode } from '@/app/features/terminal'
import { commandsHelp } from '@/app/features/terminal/terminal-commands'
import { closeWindow, openWindow, selectItems } from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import { runJavaScript } from '@/app/utils/run-javascript'
import { IconBrandNodejs, IconTerminal } from '@tabler/icons-react'
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'

/** Phones would capitalize and correct commands while they are typed. */
const plainTyping = {
  autoCapitalize: 'none',
  autoComplete: 'off',
  autoCorrect: 'off',
  spellCheck: false,
}

const commandLineClass =
  'w-full resize-none overflow-hidden whitespace-pre phone:whitespace-pre-wrap phone:wrap-anywhere border-none bg-transparent font-mono leading-normal outline-hidden'

function PromptLabel({ mode }: { mode: TerminalMode }) {
  return (
    <h2 className="flex shrink-0 items-center gap-2">
      <span>{mode === 'node' ? 'console' : 'desktop'}</span>
      {mode === 'node' ? (
        <IconBrandNodejs className="size-5 text-green-500" stroke={1.5} />
      ) : (
        <IconTerminal stroke={2} />
      )}
    </h2>
  )
}

/** What a desktop command prints, apart from its errors. */
function CommandOutput({ command }: { command: string }) {
  const folders = useSelector(selectItems)

  if (command === 'pwd') {
    return <p className="font-medium text-green-500">/desktop</p>
  }

  if (command === 'ls') {
    return (
      <ul className="font-medium text-green-500">
        {folders
          .filter(({ type }) => type === 'folder')
          .map(({ name }) => (
            <li key={name}>/{name}</li>
          ))}
      </ul>
    )
  }

  if (command === 'help') {
    return (
      <ul className="font-medium text-green-500">
        {commandsHelp.map(({ action, command: name }) => (
          <li key={name}>
            {name} -{' '}
            <span className="text-light-text dark:text-dark-text">
              {action}
            </span>
          </li>
        ))}
      </ul>
    )
  }

  return null
}

export function Terminal() {
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const dispatch = useDispatch()
  const [prompt, setPrompt] = useState('')
  const { history, mode } = useSelector((state) => state.terminal)

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [mode])

  useEffect(() => {
    const element = scrollRef.current
    element?.scrollTo({ top: element.scrollHeight, behavior: 'smooth' })
  }, [history, mode])

  const submitCommand = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    dispatch(runPrompt(prompt))
    setPrompt('')

    const [command, folderId] = prompt.trim().split(' ')
    if (command === 'cat' && folderId) {
      dispatch(openWindow(folderId.toLowerCase()))
    } else if (prompt.trim() === 'exit') {
      dispatch(closeWindow('terminal'))
    }
  }

  const submitCode = async (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return

    const code = prompt.trim()
    if (!code) return

    event.preventDefault()
    setPrompt('')

    if (code === 'exit' || code === 'clear') {
      dispatch(runPrompt(code))
      return
    }

    const output = await runJavaScript(code)
    dispatch(runNode({ command: code, ...output }))
  }

  /** Tapping anywhere is enough to type, unless it selected some text. */
  const focusPrompt = () => {
    if (window.getSelection()?.isCollapsed !== false) {
      inputRef.current?.focus({ preventScroll: true })
    }
  }

  return (
    <div
      className="phone:h-full max-h-full overflow-y-auto p-4"
      onClick={focusPrompt}
      ref={scrollRef}
    >
      {history.map((entry) => (
        <div key={entry.id}>
          <div
            className={`flex gap-2 ${entry.mode === 'node' ? 'flex-col' : ''}`}
          >
            <PromptLabel mode={entry.mode} />
            <p className={commandLineClass}>{entry.command}</p>
          </div>
          {entry.mode === 'directory' && (
            <CommandOutput command={entry.command} />
          )}
          {entry.console && (
            <p className="whitespace-pre-line text-green-500">
              {entry.console}
            </p>
          )}
          {entry.result && (
            <p className="font-mono whitespace-pre-wrap text-sky-500">
              {entry.result}
            </p>
          )}
          {entry.error && (
            <p
              className={`text-red-500 ${entry.mode === 'directory' ? 'font-medium' : ''}`}
            >
              {entry.error}
            </p>
          )}
        </div>
      ))}
      <div className={mode === 'directory' ? 'flex gap-2' : ''}>
        <PromptLabel mode={mode} />
        {mode === 'directory' ? (
          <form className="w-full" onSubmit={submitCommand}>
            <input
              {...plainTyping}
              aria-label="Terminal command"
              className={commandLineClass}
              onChange={(event) => setPrompt(event.target.value)}
              ref={inputRef}
              value={prompt}
            />
            <input hidden type="submit" />
          </form>
        ) : (
          <textarea
            {...plainTyping}
            aria-label="JavaScript console"
            className={commandLineClass}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={submitCode}
            ref={inputRef}
            rows={5}
            value={prompt}
          />
        )}
      </div>
    </div>
  )
}
