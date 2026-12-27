export const formatAccuracy = (value) => value?.toFixed(1) ?? '–'

export function formatScore(evaluation) {
  if (!evaluation) return ''
  const { cp, mate, winner } = evaluation
  if (winner) return winner === 'w' ? '1-0' : '0-1'
  if (mate !== null && mate !== undefined) return `${mate > 0 ? '+' : '-'}M${Math.abs(mate)}`
  if (cp === null || cp === undefined) return ''
  // Anything that rounds to nothing is level, not "-0.0".
  if (Math.abs(cp) < 5) return '0.0'
  return `${cp > 0 ? '+' : ''}${(cp / 100).toFixed(1)}`
}

// Very short or odd games are called "Undefined".
export const shortOpening = (name) =>
  !name || name === 'Undefined' ? '' : name.replace(/(\s+|\.{3})\d+\..*$/, '')

export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function dayLabel(endTime) {
  const date = new Date(endTime * 1000)
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`
}
