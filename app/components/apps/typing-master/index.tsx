'use client'

import { IconClock } from '@tabler/icons-react'
import { Button } from 'glisse'
import { type ChangeEvent, useEffect, useState } from 'react'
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
  if (typedCharacter === character) return 'text-green-400'
  return character === ' ' ? 'bg-red-400' : 'text-red-400'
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

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setHasStarted(true)

    if (target.value.length < text.length) {
      setTyped(target.value)
      return
    }

    setFinishedAttempts([...finishedAttempts, { text, typed: target.value }])
    setText(pickText())
    setTyped('')
  }

  return (
    <div className="phone:px-4 max-h-full overflow-x-hidden overflow-y-auto p-2 sm:p-4">
      <div className="flex flex-col items-center gap-4 sm:gap-8">
        <div className="phone:flex-row phone:items-center phone:px-0 flex w-full flex-col justify-between gap-4 px-2 sm:flex-row">
          <div className="phone:text-[17px] flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-4 sm:text-lg">
            <h2>WPM: {score.correct}</h2>
            <h2>Missed: {score.missed}</h2>
          </div>
          <div className="flex items-center gap-2 font-medium sm:gap-4">
            <Button
              className="phone:min-h-11!"
              onClick={onRestart}
              size="md"
              variant="filled"
            >
              Restart
            </Button>
            <h4 className="flex items-center gap-1 rounded-sm bg-white px-2 py-1 text-sm font-medium sm:px-3 sm:py-1.5 sm:text-base dark:bg-black">
              <IconClock className="size-4 sm:size-5" />
              {secondsLeft}s
            </h4>
          </div>
        </div>
        <div className="phone:px-0 phone:text-[24px] phone:leading-8 w-full max-w-4xl px-2 text-base font-medium wrap-break-word sm:text-2xl lg:text-3xl">
          {Array.from(text, (character, index) => (
            <span
              className={getCharacterClass(character, typed[index])}
              key={index}
            >
              {character}
            </span>
          ))}
        </div>
        <input
          aria-label="Type the text above"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          className="bg-light-foreground dark:bg-dark-foreground phone:mx-0 phone:rounded-[20px] phone:bg-(--ios-cell) phone:px-4 phone:text-[20px] mx-2 w-full max-w-4xl rounded-md px-3 py-3 text-base font-medium focus:outline-hidden sm:mx-0 sm:px-4 sm:py-4 sm:text-2xl lg:text-3xl"
          disabled={isOver}
          onChange={handleChange}
          spellCheck={false}
          value={typed}
        />
      </div>
    </div>
  )
}

/** Counts how many words are typed correctly in one minute. */
export function TypingMaster() {
  const [round, setRound] = useState(0)

  // A new key starts the round over with fresh state.
  return <Round key={round} onRestart={() => setRound(round + 1)} />
}
