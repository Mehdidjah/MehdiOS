import { useState } from 'react'

export type Operator = '+' | '-' | '×' | '÷'

const OPERATORS = ['+', '-', '×', '÷']
/** Leaves out the rounding errors of 0.1 + 0.2 and the like. */
const PRECISION = 12

/** Evaluates what the keypad can type. Returns null when there is no result. */
const evaluate = (expression: string) => {
  try {
    const code = expression.replaceAll('×', '*').replaceAll('÷', '/')
    const result = Number(new Function(`return ${code}`)())
    return Number.isFinite(result)
      ? String(Number(result.toPrecision(PRECISION)))
      : null
  } catch {
    return null
  }
}

/** The expression being typed, and what every key does to it. */
export function useCalculator() {
  const [history, setHistory] = useState('')
  const [expression, setExpression] = useState('')
  const [mode, setMode] = useState<'typing' | 'result'>('result')
  const lastKey = expression.at(-1) ?? ''
  const isNumber = expression !== '' && !Number.isNaN(Number(expression))

  const press = (value: string) => {
    setMode('typing')
    setExpression(expression + value)
  }

  /** Types over a result, and after anything else. */
  const pressNumber = (value: string) => {
    if (mode === 'typing') return press(value)
    setMode('typing')
    setExpression(value)
  }

  return {
    /** What was calculated to get the number on the display. */
    history,
    expression,
    mode,
    pressDigit: (digit: string) => {
      if (expression || digit !== '0') pressNumber(digit)
    },
    pressOperator: (operator: Operator) => {
      const isAllowed =
        operator === '+'
          ? // Unlike the other operators, plus may follow a minus.
            expression && !['+', '×', '÷'].includes(lastKey)
          : expression
            ? !OPERATORS.includes(lastKey)
            : operator === '-'
      if (isAllowed) press(operator)
    },
    pressDecimal: () => {
      if (mode === 'result') return pressNumber('0.')
      if (lastKey === '.') return
      press(!expression || OPERATORS.includes(lastKey) ? '0.' : '.')
    },
    toggleSign: () => {
      if (isNumber) setExpression(String(-1 * Number(expression)))
    },
    takePercent: () => {
      if (!isNumber) return
      setExpression(evaluate(`${expression}/100`) ?? expression)
      setMode('result')
    },
    deleteLast: () => setExpression(expression.slice(0, -1)),
    clear: () => {
      setHistory('')
      setExpression('')
    },
    calculate: () => {
      if (!expression) return

      const result = evaluate(expression)
      if (result === null) {
        setExpression('Error')
        setMode('result')
        return
      }

      setHistory(expression)
      setExpression(result)
      setMode('result')
    },
  }
}
