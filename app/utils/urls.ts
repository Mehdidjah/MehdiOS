const SEARCH_PREFIX = 'search:'

/** The host of a URL without `www.`, or the text itself when it is no URL. */
export const getHostname = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** A URL without the parts that nobody reads. */
export const getReadableUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/?(\?.*)?$/, '')

const isUrl = (text: string) => {
  try {
    return Boolean(new URL(text))
  } catch {
    return text.includes('.') && !text.includes(' ')
  }
}

/**
 * Turns what was typed in Safari's address field into a URL. Anything that is
 * not one becomes a search, stored as `search:<query>`.
 */
export const toBrowserUrl = (input: string) => {
  const text = input.trim()
  if (!text || /^https?:\/\//.test(text)) return text

  return isUrl(text)
    ? `https://${text}`
    : `${SEARCH_PREFIX}${encodeURIComponent(text)}`
}

/** The words searched for, or an empty string when the URL is a web page. */
export const getSearchQuery = (url: string) =>
  url.startsWith(SEARCH_PREFIX)
    ? decodeURIComponent(url.slice(SEARCH_PREFIX.length))
    : ''

const normalizeUrl = (url: string) => {
  try {
    return new URL(url).href
  } catch {
    return url
  }
}

export const isSameUrl = (left: string, right: string) =>
  normalizeUrl(left) === normalizeUrl(right)

/** A link that opens the visitor's mail app with a message already written. */
export const getMailLink = (email: string, subject: string, body: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
