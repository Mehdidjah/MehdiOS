import { folders } from '@/app/features/windows/folders'
import type { RunJavaScriptResult } from '@/app/utils/run-javascript'
import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import { commands } from './terminal-commands'

/** `directory` takes desktop commands, `node` runs JavaScript. */
export type TerminalMode = 'directory' | 'node'

interface TerminalEntry extends Partial<RunJavaScriptResult> {
  id: string
  command: string
  mode: TerminalMode
}

interface TerminalState {
  mode: TerminalMode
  history: TerminalEntry[]
}

const initialState: TerminalState = { mode: 'directory', history: [] }

/** The message a desktop command fails with, if it fails. */
const getCommandError = (command: string) => {
  const [name, argument] = command.split(' ')

  if (name === 'cd') {
    return "You can't change directory due to Author's restriction"
  }

  if (name === 'cat') {
    if (!argument) return 'Invalid command prompt, try > cat <directory_name>'

    return folders.some(({ id }) => id === argument.toLowerCase())
      ? undefined
      : `The following directory "${argument}" is not found`
  }

  return command === '' || commands.includes(command)
    ? undefined
    : `The term "${command}" is not recognized as a name of a cmdlet, type "help" to get available commands.`
}

const terminalSlice = createSlice({
  name: 'terminal',
  initialState,
  reducers: {
    runPrompt: ({ history, mode }, action: PayloadAction<string>) => {
      const command = action.payload.trim()
      const entry = { id: nanoid(), command, mode }

      if (command === 'clear' || (command === 'exit' && mode === 'directory')) {
        return { mode, history: [] }
      }

      if (mode === 'node') {
        if (command !== 'exit') return
        return { mode: 'directory', history: [...history, entry] }
      }

      return {
        mode: command === 'node' ? 'node' : mode,
        history: [...history, { ...entry, error: getCommandError(command) }],
      }
    },
    runNode: (
      state,
      action: PayloadAction<RunJavaScriptResult & { command: string }>
    ) => {
      state.history.push({
        ...action.payload,
        id: nanoid(),
        mode: 'node',
      })
    },
  },
})

export const { runPrompt, runNode } = terminalSlice.actions
export const terminalReducer = terminalSlice.reducer
