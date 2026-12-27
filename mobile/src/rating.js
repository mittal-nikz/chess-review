// What rating a player played like in one game. chess.com doesn't publish how
// it works this out; this curve was fitted to ratings it has shown, and it
// levels off for very good and very bad games as chess.com's do.
const TYPICAL = 69 // the accuracy a 1000-rated player usually gets
const PER_POINT = 0.009 // how much more is expected per rating point above that
const SWING = 1000
const SPREAD = 23

export function gameRating(rating, accuracy) {
  if (!rating || accuracy === null || accuracy === undefined) return null
  const expected = TYPICAL + PER_POINT * (rating - 1000)
  const played = rating + SWING * Math.tanh((accuracy - expected) / SPREAD)
  return Math.max(100, Math.round(played / 50) * 50)
}
