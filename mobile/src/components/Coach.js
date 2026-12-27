// The coach: a small rook who blinks, hops when something happens, and looks
// pleased or worried depending on the move.
import { useEffect, useRef } from 'react'
import { Animated, Easing, View } from 'react-native'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'
import { look } from '../theme'

const CREAM = '#fbf3e2'
const SHADE = '#e3d3b2'
const INK = look.pieces.dark

const MOODS = {
  calm: { mouth: 'M43 80q7 5 14 0', brows: ['M32 51q6 -3 12 -1', 'M56 50q6 -2 12 1'], look: 0 },
  happy: { mouth: 'M40 77q10 14 20 0z', brows: ['M32 48q6 -5 12 -2', 'M56 46q6 -3 12 2'], look: -1, open: true },
  worried: { mouth: 'M42 83q8 -7 16 0', brows: ['M32 52l12 -5', 'M56 47l12 5'], look: 1 },
}

const MOOD_OF = {
  brilliant: 'happy',
  best: 'happy',
  mistake: 'worried',
  miss: 'worried',
  blunder: 'worried',
}
export const moodFor = (category) => MOOD_OF[category] ?? 'calm'

const run = (value, toValue, duration, easing = Easing.inOut(Easing.quad)) =>
  Animated.timing(value, { toValue, duration, easing, useNativeDriver: true })

// `beat` changes whenever the coach should react.
export default function Coach({ size = 64, mood = 'calm', beat }) {
  const up = useRef(new Animated.Value(0)).current
  const tilt = useRef(new Animated.Value(0)).current
  const lids = useRef(new Animated.Value(0)).current
  const first = useRef(true)
  const { mouth, brows, look, open } = MOODS[mood]

  useEffect(() => {
    const blink = Animated.loop(Animated.sequence([Animated.delay(3200), run(lids, 1, 60), run(lids, 0, 90)]))
    blink.start()
    return () => blink.stop()
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (mood === 'worried') {
      Animated.sequence([run(tilt, -1, 70), run(tilt, 1, 90), run(tilt, -0.6, 80), run(tilt, 0, 90)]).start()
      return
    }
    Animated.sequence([
      run(up, 1, mood === 'happy' ? 130 : 90, Easing.out(Easing.quad)),
      Animated.spring(up, { toValue: 0, friction: 5, tension: 160, useNativeDriver: true }),
    ]).start()
  }, [beat])

  const unit = size / 100
  const lid = { position: 'absolute', top: 55 * unit, width: 16 * unit, height: 16 * unit, borderRadius: 8 * unit, backgroundColor: SHADE, opacity: lids }
  const shape = (extra) => (
    <G {...extra}>
      <Rect x="17" y="6" width="17" height="24" rx="5" />
      <Rect x="41.5" y="6" width="17" height="24" rx="5" />
      <Rect x="66" y="6" width="17" height="24" rx="5" />
      <Rect x="17" y="18" width="66" height="24" rx="7" />
      <Path d="M27 38H73L79 94H21Z" />
      <Rect x="13" y="90" width="74" height="17" rx="8" />
    </G>
  )
  return (
    <View style={{ width: size, height: size * 1.14 }}>
      <Animated.View
        style={{
          transform: [
            { translateY: up.interpolate({ inputRange: [0, 1], outputRange: [0, (mood === 'happy' ? -11 : -5) * unit] }) },
            { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] }) },
          ],
        }}
      >
        <Svg width={size} height={size * 1.14} viewBox="0 0 100 114">
          {shape({ fill: INK, stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' })}
          {shape({ fill: CREAM })}
          <Rect x="17" y="35" width="66" height="7" rx="3.5" fill={SHADE} />
          <Rect x="13" y="99" width="74" height="8" rx="4" fill={SHADE} />
          <Ellipse cx="34" cy="75" rx="5" ry="3" fill="#e7a07c" opacity="0.55" />
          <Ellipse cx="66" cy="75" rx="5" ry="3" fill="#e7a07c" opacity="0.55" />
          {[38, 62].map((x) => (
            <G key={x}>
              <Circle cx={x} cy="63" r="8" fill="#fff" stroke={INK} strokeWidth="2" />
              <Circle cx={x + 1} cy={63 + look * 1.5} r="4.2" fill={INK} />
              <Circle cx={x + 2.6} cy={61.2 + look * 1.5} r="1.4" fill="#fff" />
            </G>
          ))}
          {brows.map((d) => (
            <Path key={d} d={d} fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          ))}
          <Path d={mouth} fill={open ? '#8f3a2d' : 'none'} stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M50 94L36 87.5V100.5ZM50 94L64 87.5V100.5Z" fill="#e58a55" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <Circle cx="50" cy="94" r="4" fill="#e58a55" stroke={INK} strokeWidth="2" />
        </Svg>
        <Animated.View style={[lid, { left: 30 * unit }]} />
        <Animated.View style={[lid, { left: 54 * unit }]} />
      </Animated.View>
    </View>
  )
}
