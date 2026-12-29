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
// Everyone who uses the app on this phone: [{ name, avatar, rating }], the last
// two as they were when last seen.
export const loadPlayers = () => read('players')
export const savePlayers = (players) => write('players', players)

export const loadLook = () => read('look')
export const saveLook = (id) => write('look', id)

export const loadSound = () => read('sound')
export const saveSound = (on) => write('sound', on)

// The engine's lines above the board: { count, free, review }, where the last
// two say if they're shown on the free board and in the review.
export const loadLineSetting = () => read('lines')
export const saveLineSetting = (setting) => write('lines', setting)

export async function loadReview(url, length) {
  const saved = await read(review(url))
  return Array.isArray(saved) && saved.length === length ? saved : null
}

export const saveReview = (url, evals) =>
  write(
    review(url),
    evals.map((e) => e && { depth: e.depth, cp: e.cp, mate: e.mate, bestMove: e.bestMove })
  )

// Learning belongs to whoever is signed in, so two people can share a phone.
// Work that goes on for a while says whose it is, as they may switch meanwhile.
let owner = ''
export const setOwner = (name) => {
  owner = (name ?? '').toLowerCase()
}
export const currentOwner = () => owner
const own = (key, name = owner) => `${key}:${name.toLowerCase()}`

// Which lessons are done, and the positions waiting to be practised.
export const loadLessons = async () => (await read(own('lessons'))) ?? {}
export const saveLessons = (lessons) => write(own('lessons'), lessons)
// Where you are in the lessons you haven't finished: { id: { at, results } }.
export const loadPlaces = async () => (await read(own('places'))) ?? {}
export const savePlaces = (places) => write(own('places'), places)
export const loadCards = async (name) => (await read(own('cards', name))) ?? { cards: {}, games: {} }
export const saveCards = (cards, name) => write(own('cards', name), cards)
// The ideas you used in each reviewed game: { url: { at, ids } }.
export const loadUses = async (name) => (await read(own('uses', name))) ?? {}
export const saveUses = (uses, name) => write(own('uses', name), uses)
// Endless puzzles: { rating, count, seen }.
export const loadPuzzles = () => read(own('puzzles'))
export const savePuzzles = (puzzles) => write(own('puzzles'), puzzles)

// Accuracy of reviewed games, for the games list: { url: { white, black } }.
export const loadSummaries = async () => (await read(SUMMARIES)) ?? {}

export async function saveSummary(url, accuracy) {
  await write(SUMMARIES, { ...(await loadSummaries()), [url]: accuracy })
}
