const PREFIX = 'chessReview.analysis.'

export function hasCachedAnalysis(gameUrl) {
  try {
    return localStorage.getItem(PREFIX + gameUrl) !== null
  } catch {
    return false
  }
}

export function loadCachedAnalysis(gameUrl, expectedLength) {
  try {
    const raw = localStorage.getItem(PREFIX + gameUrl)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length !== expectedLength) return null
    return parsed
  } catch {
    return null
  }
}

export function saveCachedAnalysis(gameUrl, analysis) {
  try {
    const slim = analysis.map(
      (e) => e && { depth: e.depth, cp: e.cp, mate: e.mate, bestMove: e.bestMove }
    )
    localStorage.setItem(PREFIX + gameUrl, JSON.stringify(slim))
  } catch {
    // Storage full or unavailable - caching is a convenience, not required.
  }
}
