// The "reviewing" show on the report: the graph fills in one quick sweep while
// the accuracy and rating flick through random numbers. The move counts stay at
// zero until it finishes, then fill in row by row.
import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform } from 'react-native'
import * as Haptics from 'expo-haptics'
import { CATEGORY_ORDER } from './shared'

// A saved review sweeps across in this long. A new one follows the engine.
const SWEEP_MS = 1200
const STEP_MS = 420
const START = 0.06
const ROW_MS = 40
const ROWS = CATEGORY_ORDER.length

// `run` changes whenever a review starts; `analysed` goes from 0 to 1.
export function useReveal(run, analysed, failed) {
  const bar = useRef(new Animated.Value(0)).current
  const aimed = useRef(0)
  const [analysing, setAnalysing] = useState(true)
  const [landed, setLanded] = useState(0)

  // A new review: empty the graph and start moving at once, before the engine
  // has answered.
  useEffect(() => {
    aimed.current = START
    bar.setValue(0)
    Animated.timing(bar, { toValue: START, duration: STEP_MS, useNativeDriver: true }).start()
    setAnalysing(true)
    setLanded(0)
  }, [run])

  // Each animation runs natively from wherever the bar is, so it never jumps.
  useEffect(() => {
    if (failed) {
      setAnalysing(false)
      setLanded(ROWS)
      return
    }
    if (analysed <= aimed.current) return
    const from = aimed.current
    aimed.current = analysed
    const last = analysed >= 1
    Animated.timing(bar, {
      toValue: analysed,
      duration: last ? Math.max(250, (1 - from) * SWEEP_MS) : STEP_MS,
      easing: last ? Easing.inOut(Easing.quad) : Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && last) setAnalysing(false)
    })
  }, [run, analysed, failed])

  useEffect(() => {
    if (analysing || failed) return undefined
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
    let row = 0
    const timer = setInterval(() => {
      row += 1
      setLanded(row)
      if (row >= ROWS) clearInterval(timer)
    }, ROW_MS)
    return () => clearInterval(timer)
  }, [analysing])

  return { bar, analysing, landed, running: analysing || landed < ROWS }
}
