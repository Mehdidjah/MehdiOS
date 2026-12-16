export interface RunJavaScriptResult {
  console: string
  result: string
  error: string
}

const TIMEOUT_MS = 3000

// Runs inside a throwaway Web Worker so visitor code never reaches the server
// and cannot touch the page. Each run gets a fresh worker; it is terminated on
// completion or timeout, which also stops infinite loops.
const WORKER_SOURCE = `
const inspect = (value, seen = new WeakSet()) => {
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'bigint') return value + 'n'
  if (typeof value === 'symbol') return value.toString()
  if (typeof value === 'function') return '[Function: ' + (value.name || 'anonymous') + ']'
  if (value === undefined) return 'undefined'
  if (value instanceof Error) return value.name + ': ' + value.message
  if (value === null || typeof value !== 'object') return String(value)
  if (seen.has(value)) return '[Circular]'
  seen.add(value)
  if (Array.isArray(value)) {
    return '[ ' + value.map((item) => inspect(item, seen)).join(', ') + ' ]'
  }
  const entries = Object.entries(value).map(
    ([key, item]) => key + ': ' + inspect(item, seen)
  )
  return entries.length ? '{ ' + entries.join(', ') + ' }' : '{}'
}

const format = (value) => (typeof value === 'string' ? value : inspect(value))
const logs = []
const capture = (...args) => {
  logs.push(args.map(format).join(' '))
}
console.log = capture
console.info = capture
console.warn = capture
console.error = capture

self.onmessage = async (event) => {
  try {
    const value = await (0, eval)(event.data)
    self.postMessage({
      console: logs.join('\\n'),
      result: value === undefined ? '' : inspect(value),
      error: '',
    })
  } catch (error) {
    self.postMessage({
      console: logs.join('\\n'),
      result: '',
      error: error instanceof Error ? error.name + ': ' + error.message : String(error),
    })
  }
}
`

/** Evaluates JavaScript in an isolated Web Worker in the visitor's browser. */
export function runJavaScript(code: string): Promise<RunJavaScriptResult> {
  return new Promise((resolve) => {
    const workerUrl = URL.createObjectURL(
      new Blob([WORKER_SOURCE], { type: 'text/javascript' })
    )
    const worker = new Worker(workerUrl)

    const finish = (result: RunJavaScriptResult) => {
      window.clearTimeout(timeoutId)
      worker.terminate()
      URL.revokeObjectURL(workerUrl)
      resolve(result)
    }

    const timeoutId = window.setTimeout(() => {
      finish({
        console: '',
        result: '',
        error: `Execution stopped after ${TIMEOUT_MS / 1000}s`,
      })
    }, TIMEOUT_MS)

    worker.onmessage = (event: MessageEvent<RunJavaScriptResult>) => {
      finish(event.data)
    }
    worker.onerror = (event) => {
      event.preventDefault()
      finish({
        console: '',
        result: '',
        error: event.message || 'Script error',
      })
    }

    worker.postMessage(code)
  })
}
