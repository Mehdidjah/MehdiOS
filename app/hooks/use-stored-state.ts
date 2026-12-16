import { useState } from 'react'

/** What localStorage refused to take, kept until the page is closed. */
const unsaved = new Map<string, unknown>()

const load = <State>(key: string, restore: (saved: unknown) => State) => {
  if (unsaved.has(key)) return unsaved.get(key) as State

  try {
    return restore(JSON.parse(localStorage.getItem(key) ?? 'null'))
  } catch (error) {
    console.error(`Failed to load ${key}:`, error)
    return restore(null)
  }
}

const save = (key: string, state: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    unsaved.delete(key)
  } catch (error) {
    console.error(`Failed to save ${key}:`, error)
    unsaved.set(key, state)
  }
}

/**
 * State that is also written to localStorage on every change. `restore` gets
 * the saved value, or null the first time, and returns the state to start with.
 * Only for components that are never prerendered, such as window content.
 */
export function useStoredState<State>(
  key: string,
  restore: (saved: unknown) => State
) {
  const [state, setState] = useState(() => load(key, restore))

  const saveState = (nextState: State) => {
    setState(nextState)
    save(key, nextState)
  }

  return [state, saveState] as const
}
