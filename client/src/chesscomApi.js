async function chessComFetch(url) {
  const res = await fetch(url)
  if (!res.ok) {
    const err = new Error(`chess.com request failed: ${res.status} ${res.statusText}`)
    err.status = res.status
    throw err
  }
  return res.json()
}

function openingNameFromEcoUrl(ecoUrl) {
  if (!ecoUrl) return null
  const slug = ecoUrl.split('/openings/')[1]
  if (!slug) return null
  return decodeURIComponent(slug.replace(/-/g, ' '))
}

export async function getPlayerProfile(username) {
  try {
    const data = await chessComFetch(
      `https://api.chess.com/pub/player/${encodeURIComponent(username)}`
    )
    return { avatar: data.avatar || null, name: data.name || null }
  } catch {
    return { avatar: null, name: null }
  }
}

// False only when chess.com says there's no such player, so nobody is turned away
// for being offline.
export async function playerExists(username) {
  try {
    await chessComFetch(`https://api.chess.com/pub/player/${encodeURIComponent(username)}`)
    return true
  } catch (err) {
    return err.status !== 404
  }
}

// Current and best rating per time control, or null if unavailable.
export async function getPlayerStats(username) {
  try {
    return await chessComFetch(
      `https://api.chess.com/pub/player/${encodeURIComponent(username)}/stats`
    )
  } catch {
    return null
  }
}

async function getArchives(username) {
  const data = await chessComFetch(
    `https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/archives`
  )
  return data.archives || []
}

export async function getRecentGames(username, monthsBack = 3) {
  const archives = await getArchives(username)
  const recentUrls = archives.slice(-monthsBack).reverse()

  const months = await Promise.all(recentUrls.map((url) => chessComFetch(url)))

  return months
    .flatMap((m) => m.games || [])
    .filter((g) => g.rules === 'chess')
    .sort((a, b) => b.end_time - a.end_time)
    .map((g) => ({
      url: g.url,
      pgn: g.pgn,
      timeClass: g.time_class,
      rated: g.rated,
      endTime: g.end_time,
      opening: openingNameFromEcoUrl(g.eco),
      // Only some games come with chess.com's own accuracy.
      accuracies: g.accuracies ?? null,
      white: {
        username: g.white.username,
        rating: g.white.rating,
        result: g.white.result,
      },
      black: {
        username: g.black.username,
        rating: g.black.rating,
        result: g.black.result,
      },
    }))
}
