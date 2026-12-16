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
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { VscPercentage } from 'react-icons/vsc'

const OPERATORS = ['+', '-', '×', '÷']

/** Evaluates what the keypad can type. Returns null when there is no result. */
const evaluate = (expression: string) => {
  try {
    const code = expression.replaceAll('×', '*').replaceAll('÷', '/')
    const result: unknown = new Function(`return ${code}`)()
    return Number.isFinite(result) ? String(result) : null
  } catch {
    return null
  }
}

export function Calculator() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [history, setHistory] = useState('')
  const [expression, setExpression] = useState('')
  const [mode, setMode] = useState<'typing' | 'result'>('result')
  const lastKey = expression.at(-1) ?? ''

  useEffect(() => {
    const input = inputRef.current
    if (input) input.scrollLeft = mode === 'typing' ? input.scrollWidth : 0
  }, [expression, mode])

  const press = (value: string) => {
    setMode('typing')
    setExpression(expression + value)
  }

  const pressOperator = (operator: string) => {
    const isAllowed = expression
      ? !OPERATORS.includes(lastKey)
      : operator === '-'
    if (isAllowed) press(operator)
  }

  const pressPlus = () => {
    // Unlike the other operators, plus may follow a minus.
    if (expression && !['+', '×', '÷'].includes(lastKey)) press('+')
  }

  const pressDecimal = () => {
    if (lastKey === '.') return
    press(!expression || OPERATORS.includes(lastKey) ? '0.' : '.')
  }

  const toggleSign = () => {
    if (expression && !Number.isNaN(Number(expression))) {
      setExpression(String(-1 * Number(expression)))
    }
  }

  const clear = () => {
    setHistory('')
    setExpression('')
  }

  const calculate = () => {
    if (!expression) return

    const result = evaluate(expression)
    if (result === null) {
      setExpression('Error')
      return
    }

    setHistory(expression)
    setExpression(result)
    setMode('result')
  }

  const digitKeys = (digits: string) =>
    [...digits].map((digit) => (
      <Key key={digit} onPress={() => press(digit)}>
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
            <Key onPress={() => setExpression(expression.slice(0, -1))}>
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
          <Key highlighted onPress={pressPlus}>
            <IconPlus stroke={2} />
          </Key>
          <Key>
            <IconCalculator stroke={2} />
          </Key>
          <Key
            onPress={() => {
              if (expression) press('0')
            }}
          >
            0
          </Key>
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
