'use client'

import { Component, type ReactNode } from 'react'

/** Keeps the other apps alive when one fails, and shows `fallback` instead. */
export class AppErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasFailed: boolean }
> {
  state = { hasFailed: false }

  static getDerivedStateFromError() {
    return { hasFailed: true }
  }

  render() {
    return this.state.hasFailed ? this.props.fallback : this.props.children
  }
}
