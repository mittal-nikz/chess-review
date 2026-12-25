export const formatAccuracy = (value) => value?.toFixed(1) ?? '–'

export function formatScore(evaluation) {
  if (!evaluation) return ''
  const { cp, mate, winner } = evaluation
  if (winner) return winner === 'w' ? '1-0' : '0-1'
  if (mate !== null && mate !== undefined) return `${mate > 0 ? '+' : '-'}M${Math.abs(mate)}`
  if (cp === null || cp === undefined) return ''
  return `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(1)}`
}

export function gameResult(game) {
  if (game.white.result === 'win') return '1-0'
  if (game.black.result === 'win') return '0-1'
  return '½-½'
}

// chess.com opening names trail a move list ("... 4...h6 5.c3 d6").
export const shortOpening = (name) => name?.replace(/(\s+|\.{3})\d+\..*$/, '') ?? ''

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
