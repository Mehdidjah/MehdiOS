'use client'

import { Component, type ReactNode } from 'react'
import { TitledWindow } from './titled-window'

/** Keeps the desktop and the other windows alive when one app fails. */
export class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasFailed: boolean }
> {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    if (!this.state.hasFailed) return this.props.children

    return (
      <TitledWindow>
        <p className="p-4 text-center">
          This app could not be opened. Reload the page to try again.
        </p>
      </TitledWindow>
    )
  }
}
