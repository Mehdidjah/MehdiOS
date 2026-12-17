'use client'

import { ScrollView } from '@/app/components/ui/scroll-view'
import { WindowLayout } from '@/app/components/window/window-layout'
import { Button, Input } from 'glisse'
import { type ReactNode, useEffect, useState } from 'react'
import { typingTexts } from './typing-texts'

const ROUND_SECONDS = 60

interface Attempt {
  text: string
  typed: string
}

const pickText = () =>
  typingTexts[Math.floor(Math.random() * typingTexts.length)]

const toWords = (texts: string[]) =>
  texts.join(' ').split(/\s+/).filter(Boolean)

/** Compares the typed words with the expected ones, position by position. */
const getScore = (attempts: Attempt[]) => {
  const expected = toWords(attempts.map(({ text }) => text))
  const typed = toWords(attempts.map(({ typed }) => typed)).slice(
    0,
    expected.length
  )
  const correct = typed.filter((word, index) => word === expected[index]).length

  return { correct, missed: typed.length - correct }
}

const getCharacterClass = (character: string, typedCharacter?: string) => {
  if (!typedCharacter) return undefined
  if (typedCharacter === character) {
    return 'text-green-700 dark:text-green-400'
  }
  return character === ' '
    ? 'bg-red-500/60'
    : 'text-red-600 underline dark:text-red-400'
}

function Round({ onRestart }: { onRestart: () => void }) {
  const [text, setText] = useState(pickText)
  const [typed, setTyped] = useState('')
  const [finishedAttempts, setFinishedAttempts] = useState<Attempt[]>([])
  const [hasStarted, setHasStarted] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS)
  const isOver = secondsLeft === 0
  const isRunning = hasStarted && !isOver
  const score = getScore(isOver ? [...finishedAttempts, { text, typed }] : [])

  useEffect(() => {
    if (!isRunning) return

    const intervalId = setInterval(
      () => setSecondsLeft((seconds) => Math.max(seconds - 1, 0)),
      1000
    )
    return () => clearInterval(intervalId)
  }, [isRunning])

  const type = (value: string) => {
    setHasStarted(true)

    if (value.length < text.length) {
      setTyped(value)
      return
    }

    setFinishedAttempts([...finishedAttempts, { text, typed: value }])
    setText(pickText())
    setTyped('')
  }

  return (
    <div className="phone:gap-5 mx-auto flex max-w-[720px] flex-col gap-4">
      <dl className="phone:gap-2.5 grid grid-cols-3 gap-3">
        <Stat label="Seconds left" value={secondsLeft} />
        <Stat label="Words per minute" value={isOver ? score.correct : '–'} />
        <Stat label="Missed" value={isOver ? score.missed : '–'} />
      </dl>
      <p className="phone:text-title text-[21px] leading-normal font-medium wrap-break-word">
        {Array.from(text, (character, index) => (
          <span
            className={getCharacterClass(character, typed[index])}
            key={index}
          >
            {character}
          </span>
        ))}
      </p>
      <Input
        aria-label="Type the text above"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        className="phone:[&_input]:text-headline! [&_input]:text-headline! w-full! max-w-none!"
        disabled={isOver}
        onValueChange={type}
        placeholder={isOver ? 'Time is up' : 'Type the text above'}
        spellCheck={false}
        type="text"
        value={typed}
      />
      <Button
        className="self-center"
        onClick={onRestart}
        variant={isOver ? 'filled' : 'glass'}
      >
        Restart
      </Button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="phone:rounded-[20px] phone:px-3.5 bg-cell flex flex-col-reverse justify-end rounded-[14px] px-4 py-2.5">
      <dt className="text-caption text-secondary">{label}</dt>
      <dd className="text-title font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

/** Counts how many words are typed correctly in one minute. */
export function TypingRounds() {
  const [round, setRound] = useState(0)

  // A new key starts the round over with fresh state.
  return <Round key={round} onRestart={() => setRound(round + 1)} />
}

export function TypingMaster() {
  return (
    <WindowLayout>
      <ScrollView className="px-6 pb-6">
        <TypingRounds />
      </ScrollView>
    </WindowLayout>
  )
}
