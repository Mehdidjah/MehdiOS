'use client'

import { store } from '@/app/store'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'

export function ReduxProvider({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}
