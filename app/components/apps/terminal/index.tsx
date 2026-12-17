'use client'

import { ScrollView } from '@/app/components/ui/scroll-view'
import { WindowLayout } from '@/app/components/window/window-layout'
import { runNode, runPrompt, type TerminalMode } from '@/app/features/terminal'
import { commandsHelp } from '@/app/features/terminal/terminal-commands'
import { closeWindow, openWindow, selectItems } from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import { runJavaScript } from '@/app/utils/run-javascript'
import { IconBrandNodejs, IconChevronRight } from '@tabler/icons-react'
import {
  type FormEvent,
  Fragment,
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
  'w-full resize-none overflow-hidden whitespace-pre phone:whitespace-pre-wrap phone:wrap-anywhere border-none bg-transparent outline-hidden'

function PromptLabel({ mode }: { mode: TerminalMode }) {
  const isNode = mode === 'node'
  const Icon = isNode ? IconBrandNodejs : IconChevronRight

  return (
    <span className="flex shrink-0 items-center gap-1 text-green-800 dark:text-green-400">
      {isNode ? 'console' : 'desktop'}
      <Icon aria-hidden className="size-[1.2em]" stroke={2} />
    </span>
  )
}

/** What a desktop command prints, apart from its errors. */
function CommandOutput({ command }: { command: string }) {
  const folders = useSelector(selectItems)

  if (command === 'pwd') {
    return <p>/desktop</p>
  }

  if (command === 'ls') {
    return (
      <ul>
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
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5">
        {commandsHelp.map(({ action, command: name }) => (
          <Fragment key={name}>
            <dt className="text-tint">{name}</dt>
            <dd className="text-secondary">{action}</dd>
          </Fragment>
        ))}
      </dl>
    )
  }

  return null
}

/** The commands typed so far, and the line to type the next one on. */
export function TerminalSession() {
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const promptRef = useRef<HTMLDivElement>(null)
  const dispatch = useDispatch()
  const [prompt, setPrompt] = useState('')
  const { history, mode } = useSelector((state) => state.terminal)

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [mode])

  useEffect(() => {
    promptRef.current?.scrollIntoView({ block: 'nearest' })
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
      className="phone:text-subhead text-body flex-1 space-y-2 font-mono leading-normal select-text"
      onClick={focusPrompt}
    >
      {history.length === 0 && (
        <p className="text-secondary">
          Type “help” to see what you can do here.
        </p>
      )}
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
            <p className="whitespace-pre-line text-green-800 dark:text-green-400">
              {entry.console}
            </p>
          )}
          {entry.result && (
            <p className="text-tint whitespace-pre-wrap">{entry.result}</p>
          )}
          {entry.error && (
            <p className="text-red-600 dark:text-red-400">{entry.error}</p>
          )}
        </div>
      ))}
      <div
        className={`scroll-mb-8 ${mode === 'directory' ? 'flex gap-2' : ''}`}
        ref={promptRef}
      >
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

export function Terminal() {
  return (
    <WindowLayout>
      <ScrollView className="flex flex-col px-5 pb-5">
        <TerminalSession />
      </ScrollView>
    </WindowLayout>
  )
}
