// Move sounds and a light tick under the finger, like a real board.
import { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio'
import * as Haptics from 'expo-haptics'
import { loadSound, saveSound } from './storage'

const SOURCES = {
  move: require('../assets/sounds/move.wav'),
  capture: require('../assets/sounds/capture.wav'),
  check: require('../assets/sounds/check.wav'),
}
let players = null

function play(kind) {
  if (!players) {
    players = {}
    // Don't pause the user's music for a click.
    setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => {})
  }
  const player = (players[kind] ??= createAudioPlayer(SOURCES[kind]))
  player.seekTo(0)
  player.play()
}

function tick() {
  const done =
    Platform.OS === 'android'
      ? Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click)
      : Haptics.selectionAsync()
  done.catch(() => {})
}

let waiting = null

// A light tick for each move passed while sliding along the graph.
export function slideFeedback() {
  clearTimeout(waiting)
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {})
}

// `move` is the chess.js move being shown, if there is one. A special move is
// felt when it lands: `effect` is its kind and `delay` how long that takes.
export function moveFeedback(move, soundOn, effect, delay = 0) {
  clearTimeout(waiting)
  if (effect) waiting = setTimeout(() => land(move, soundOn, effect), delay)
  else land(move, soundOn)
}

function land(move, soundOn, effect) {
  if (Platform.OS !== 'web') {
    if (effect) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {})
    else tick()
  }
  if (!soundOn) return
  const kind = /[+#]/.test(move?.san ?? '') ? 'check' : move?.captured ? 'capture' : 'move'
  try {
    play(kind)
  } catch {
    // A missing sound shouldn't stop the review.
  }
}

export function useSoundSetting() {
  const [on, setOn] = useState(true)
  useEffect(() => {
    loadSound().then((saved) => setOn(saved !== false))
  }, [])
  const toggle = () => {
    saveSound(!on)
    setOn(!on)
  }
  return [on, toggle]
}
