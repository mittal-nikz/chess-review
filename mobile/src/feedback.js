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

// `move` is the chess.js move being shown, if there is one.
export function moveFeedback(move, soundOn) {
  if (Platform.OS !== 'web') tick()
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
