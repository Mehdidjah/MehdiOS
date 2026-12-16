'use client'

import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import {
  IconBackspace,
  IconCalculator,
  IconDivide,
  IconEqual,
  IconMinus,
  IconPlus,
  IconPlusMinus,
  IconX,
} from '@tabler/icons-react'
import { type ReactNode, useEffect, useRef } from 'react'
import { VscPercentage } from 'react-icons/vsc'
import { useCalculator } from './use-calculator'

export function Calculator() {
  const inputRef = useRef<HTMLInputElement>(null)
  const {
    calculate,
    clear,
    deleteLast,
    expression,
    history,
    mode,
    pressDecimal,
    pressDigit,
    pressOperator,
    toggleSign,
  } = useCalculator()

  useEffect(() => {
    const input = inputRef.current
    if (input) input.scrollLeft = mode === 'typing' ? input.scrollWidth : 0
  }, [expression, mode])

  const digitKeys = (digits: string) =>
    [...digits].map((digit) => (
      <Key key={digit} onPress={() => pressDigit(digit)}>
        {digit}
      </Key>
    ))

  return (
    <div className="relative h-full">
      <WindowDragArea className="cursor-custom-auto! flex items-center p-4">
        <WindowControls />
      </WindowDragArea>
      <div className="h-full max-h-[calc(100%-44px)] overflow-y-auto p-3 pt-0">
        <div className="mb-2 flex flex-col">
          <input
            className="cursor-custom-auto! h-8 w-[220px] overflow-y-hidden bg-transparent text-right text-2xl text-gray-400 focus:outline-hidden"
            readOnly
            value={history}
          />
          <input
            className="cursor-custom-auto! w-[220px] bg-transparent text-right text-4xl focus:outline-hidden"
            readOnly
            ref={inputRef}
            value={expression || 0}
          />
        </div>
        <div className="grid grid-cols-[auto_auto_auto_auto] gap-2">
          {mode === 'typing' ? (
            <Key onPress={deleteLast}>
              <IconBackspace stroke={2} />
            </Key>
          ) : (
            <Key onPress={clear}>AC</Key>
          )}
          <Key onPress={toggleSign}>
            <IconPlusMinus stroke={2} />
          </Key>
          <Key>
            <VscPercentage className="text-2xl" />
          </Key>
          <Key highlighted onPress={() => pressOperator('÷')}>
            <IconDivide stroke={2} />
          </Key>
          {digitKeys('789')}
          <Key highlighted onPress={() => pressOperator('×')}>
            <IconX stroke={2} />
          </Key>
          {digitKeys('456')}
          <Key highlighted onPress={() => pressOperator('-')}>
            <IconMinus stroke={2} />
          </Key>
          {digitKeys('123')}
          <Key highlighted onPress={() => pressOperator('+')}>
            <IconPlus stroke={2} />
          </Key>
          <Key>
            <IconCalculator stroke={2} />
          </Key>
          {digitKeys('0')}
          <Key onPress={pressDecimal}>.</Key>
          <Key highlighted onPress={calculate}>
            <IconEqual stroke={2} />
          </Key>
        </div>
      </div>
    </div>
  )
}

function Key({
  children,
  highlighted = false,
  onPress,
}: {
  children: ReactNode
  highlighted?: boolean
  onPress?: () => void
}) {
  return (
    <button
      className={`flex size-12 items-center justify-center rounded-full text-xl font-medium ${
        highlighted
          ? 'bg-orange-400 text-white'
          : 'bg-black/10 dark:bg-white/20'
      }`}
      onClick={onPress}
      type="button"
    >
      {children}
    </button>
  )
}
