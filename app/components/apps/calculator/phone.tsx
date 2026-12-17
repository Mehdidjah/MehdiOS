'use client'

import { Display } from './display'
import { Keypad } from './keypad'
import { useCalculator } from './use-calculator'

/** The Calculator of iOS: a large display over round keys. */
export function PhoneCalculator() {
  const calculator = useCalculator()

  return (
    <div className="absolute inset-0 flex flex-col justify-end pt-(--ios-top) pr-[env(safe-area-inset-right)] pb-[calc(var(--ios-bottom)+--spacing(3))] pl-[env(safe-area-inset-left)] landscape:flex-row landscape:items-center landscape:pb-(--ios-bottom)">
      <div className="px-6 pb-3 landscape:min-w-0 landscape:flex-1">
        <Display
          expression={calculator.expression}
          history={calculator.history}
        />
      </div>
      <Keypad
        calculator={calculator}
        className="mx-auto w-full max-w-[420px] gap-[3cqw] px-[4cqw] landscape:h-full landscape:w-1/2 landscape:grid-rows-5 landscape:gap-1.5 landscape:px-3"
      />
    </div>
  )
}
