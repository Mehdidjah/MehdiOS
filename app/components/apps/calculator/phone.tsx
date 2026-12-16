'use client'

import {
  IconBackspace,
  IconDivide,
  IconEqual,
  IconMinus,
  IconPercentage,
  IconPlus,
  IconPlusMinus,
  IconX,
} from '@tabler/icons-react'
import { type ReactNode, useEffect, useRef } from 'react'
import { useCalculator } from './use-calculator'

const keyColors = {
  digit: 'bg-[#333336] active:bg-[#7a7a7e]',
  function: 'bg-[#5c5c60] active:bg-[#a5a5aa]',
  operator: 'bg-[#e08300] active:bg-[#f7b65c]',
}

const iconClass = 'size-[clamp(22px,8cqw,34px)]'

/** The Calculator of iOS: a large display over round keys. */
export function PhoneCalculator() {
  const displayRef = useRef<HTMLDivElement>(null)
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
    takePercent,
    toggleSign,
  } = useCalculator()

  // Long numbers scroll, and keep the digit typed last in sight.
  useEffect(() => {
    const display = displayRef.current
    if (display) display.scrollLeft = display.scrollWidth
  }, [expression])

  const digitKeys = (digits: string) =>
    [...digits].map((digit) => (
      <Key key={digit} label={digit} onPress={() => pressDigit(digit)}>
        {digit}
      </Key>
    ))

  return (
    <div className="absolute inset-0 flex flex-col justify-end bg-black pt-(--ios-top) pr-[env(safe-area-inset-right)] pb-[calc(var(--ios-bottom)+--spacing(3))] pl-[env(safe-area-inset-left)] text-white landscape:flex-row landscape:items-center landscape:pb-(--ios-bottom)">
      <div className="px-6 pb-3 text-right landscape:min-w-0 landscape:flex-1">
        <p className="h-8 truncate text-[22px] text-white/60 tabular-nums">
          {history}
        </p>
        <div
          aria-label="Result"
          className={`scrollbar-none overflow-x-auto leading-[1.15] font-light whitespace-nowrap tabular-nums ${
            expression.length > 7 ? 'text-[48px]' : 'text-[80px]'
          }`}
          ref={displayRef}
          role="status"
        >
          {expression || 0}
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[420px] grid-cols-4 gap-[3cqw] px-[4cqw] landscape:h-full landscape:w-1/2 landscape:grid-rows-5 landscape:gap-1.5 landscape:px-3">
        {mode === 'typing' && expression ? (
          <Key color="function" label="Delete" onPress={deleteLast}>
            <IconBackspace className={iconClass} stroke={1.8} />
          </Key>
        ) : (
          <Key color="function" label="All clear" onPress={clear}>
            AC
          </Key>
        )}
        <Key color="function" label="Change sign" onPress={toggleSign}>
          <IconPlusMinus className={iconClass} stroke={1.8} />
        </Key>
        <Key color="function" label="Percent" onPress={takePercent}>
          <IconPercentage className={iconClass} stroke={1.8} />
        </Key>
        <Key color="operator" label="Divide" onPress={() => pressOperator('÷')}>
          <IconDivide className={iconClass} stroke={2} />
        </Key>
        {digitKeys('789')}
        <Key
          color="operator"
          label="Multiply"
          onPress={() => pressOperator('×')}
        >
          <IconX className={iconClass} stroke={2} />
        </Key>
        {digitKeys('456')}
        <Key
          color="operator"
          label="Subtract"
          onPress={() => pressOperator('-')}
        >
          <IconMinus className={iconClass} stroke={2} />
        </Key>
        {digitKeys('123')}
        <Key color="operator" label="Add" onPress={() => pressOperator('+')}>
          <IconPlus className={iconClass} stroke={2} />
        </Key>
        <Key isWide label="0" onPress={() => pressDigit('0')}>
          0
        </Key>
        <Key label="Decimal point" onPress={pressDecimal}>
          .
        </Key>
        <Key color="operator" label="Equals" onPress={calculate}>
          <IconEqual className={iconClass} stroke={2} />
        </Key>
      </div>
    </div>
  )
}

function Key({
  children,
  color = 'digit',
  isWide = false,
  label,
  onPress,
}: {
  children: ReactNode
  color?: keyof typeof keyColors
  isWide?: boolean
  label: string
  onPress: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`flex items-center justify-center rounded-full text-[clamp(24px,9cqw,38px)] leading-none outline-offset-2 transition-[background-color] duration-300 focus-visible:outline-2 focus-visible:outline-white active:duration-0 landscape:aspect-auto landscape:text-[22px] ${
        isWide ? 'col-span-2' : 'aspect-square'
      } ${keyColors[color]}`}
      onClick={onPress}
      type="button"
    >
      {children}
    </button>
  )
}
