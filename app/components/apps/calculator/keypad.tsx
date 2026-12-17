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
import type { ReactNode } from 'react'
import type { useCalculator } from './use-calculator'

const keyColors = {
  digit:
    'phone:bg-[#333336] phone:active:bg-[#7a7a7e] bg-black/7 active:bg-black/20 dark:bg-white/14 dark:active:bg-white/35',
  function:
    'phone:bg-[#5c5c60] phone:active:bg-[#a5a5aa] bg-black/14 active:bg-black/28 dark:bg-white/26 dark:active:bg-white/45',
  operator: 'bg-[#d97700] text-white active:bg-[#f7b65c]',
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
      className={`phone:text-[clamp(24px,9cqw,38px)] phone:landscape:aspect-auto phone:landscape:text-[22px] phone:[&_svg]:size-[clamp(22px,8cqw,34px)] focus-visible:outline-tint flex items-center justify-center rounded-full text-[21px] leading-none inset-shadow-[0_1px_0_rgb(255_255_255/0.18)] outline-offset-2 transition-[background-color] duration-300 focus-visible:outline-2 active:duration-0 [&_svg]:size-[21px] ${
        isWide ? 'col-span-2' : 'aspect-square'
      } ${keyColors[color]}`}
      onClick={onPress}
      type="button"
    >
      {children}
    </button>
  )
}

/** The keys of the Calculator. They share the width they are given. */
export function Keypad({
  calculator: {
    calculate,
    clear,
    deleteLast,
    expression,
    mode,
    pressDecimal,
    pressDigit,
    pressOperator,
    takePercent,
    toggleSign,
  },
  className,
}: {
  calculator: ReturnType<typeof useCalculator>
  className: string
}) {
  const digitKeys = (digits: string) =>
    [...digits].map((digit) => (
      <Key key={digit} label={digit} onPress={() => pressDigit(digit)}>
        {digit}
      </Key>
    ))

  return (
    <div className={`grid grid-cols-4 ${className}`}>
      {mode === 'typing' && expression ? (
        <Key color="function" label="Delete" onPress={deleteLast}>
          <IconBackspace aria-hidden stroke={1.8} />
        </Key>
      ) : (
        <Key color="function" label="All clear" onPress={clear}>
          AC
        </Key>
      )}
      <Key color="function" label="Change sign" onPress={toggleSign}>
        <IconPlusMinus aria-hidden stroke={1.8} />
      </Key>
      <Key color="function" label="Percent" onPress={takePercent}>
        <IconPercentage aria-hidden stroke={1.8} />
      </Key>
      <Key color="operator" label="Divide" onPress={() => pressOperator('÷')}>
        <IconDivide aria-hidden stroke={2} />
      </Key>
      {digitKeys('789')}
      <Key color="operator" label="Multiply" onPress={() => pressOperator('×')}>
        <IconX aria-hidden stroke={2} />
      </Key>
      {digitKeys('456')}
      <Key color="operator" label="Subtract" onPress={() => pressOperator('-')}>
        <IconMinus aria-hidden stroke={2} />
      </Key>
      {digitKeys('123')}
      <Key color="operator" label="Add" onPress={() => pressOperator('+')}>
        <IconPlus aria-hidden stroke={2} />
      </Key>
      <Key isWide label="0" onPress={() => pressDigit('0')}>
        0
      </Key>
      <Key label="Decimal point" onPress={pressDecimal}>
        .
      </Key>
      <Key color="operator" label="Equals" onPress={calculate}>
        <IconEqual aria-hidden stroke={2} />
      </Key>
    </div>
  )
}
