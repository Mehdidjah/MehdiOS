'use client'

import { WindowLayout } from '@/app/components/window/window-layout'
import { Display } from './display'
import { Keypad } from './keypad'
import { useCalculator } from './use-calculator'

export function Calculator() {
  const calculator = useCalculator()

  return (
    <WindowLayout toolbar={[]}>
      <div className="flex h-full flex-col justify-end gap-2 p-3.5 pt-(--bar)">
        <div className="px-1.5">
          <Display
            expression={calculator.expression}
            history={calculator.history}
          />
        </div>
        <Keypad calculator={calculator} className="gap-2" />
      </div>
    </WindowLayout>
  )
}
