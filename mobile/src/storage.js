import AsyncStorage from '@react-native-async-storage/async-storage'

const USERNAME = 'username'
const SUMMARIES = 'summaries'
const review = (url) => `review:${url}`

async function read(key) {
  try {
    const raw = await AsyncStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

async function write(key, value) {
  try {
    if (value === null) await AsyncStorage.removeItem(key)
    else await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Saving is a convenience; carry on without it.
  }
}

export const loadUsername = () => read(USERNAME)
export const saveUsername = (name) => write(USERNAME, name)

export const loadSound = () => read('sound')
export const saveSound = (on) => write('sound', on)

export async function loadReview(url, length) {
  const saved = await read(review(url))
  return Array.isArray(saved) && saved.length === length ? saved : null
}

export const saveReview = (url, evals) =>
  write(
    review(url),
    evals.map((e) => e && { depth: e.depth, cp: e.cp, mate: e.mate, bestMove: e.bestMove })
  )

// Accuracy of reviewed games, for the games list: { url: { white, black } }.
export const loadSummaries = async () => (await read(SUMMARIES)) ?? {}

export async function saveSummary(url, accuracy) {
  await write(SUMMARIES, { ...(await loadSummaries()), [url]: accuracy })
}
