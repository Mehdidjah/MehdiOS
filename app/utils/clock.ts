const createFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', options)

const timeFormat = createFormat({ hour: '2-digit', minute: '2-digit' })
const clockFormat = createFormat({ hour: 'numeric', minute: '2-digit' })
const dateFormat = createFormat({
  weekday: 'short',
  month: 'short',
  day: '2-digit',
})
const longDateFormat = createFormat({
  weekday: 'long',
  month: 'long',
  day: '2-digit',
})

/** For example "09:41 AM". */
export const formatTime = (date: Date) => timeFormat.format(date)

/** For example "Tue, Jan 09". */
export const formatDate = (date: Date) => dateFormat.format(date)

/** For example "Tuesday, January 09". */
export const formatLongDate = (date: Date) => longDateFormat.format(date)

/** The time without AM or PM, as iOS shows it. For example "9:41". */
export const formatClock = (date: Date) =>
  clockFormat.format(date).replace(/\s?[AP]M$/, '')
