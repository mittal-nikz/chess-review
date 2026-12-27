// The extras for special moves: sparks and a ring for a brilliant move, and a
// crown for the winner at checkmate.
import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import Text from './Text'

const PALETTES = {
  brilliant: { ring: '#2f7fd0', sparks: ['#2f7fd0', '#ffffff', '#9cc7f2'] },
  mate: { ring: '#e3b04b', sparks: ['#e3b04b', '#ffffff', '#e58a55'] },
}

// Where each spark flies, in squares. Fixed, so it looks the same every time.
const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.16 : 0)
  const reach = [1.7, 1.15, 1.45][i % 3]
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, size: [0.22, 0.15, 0.18][i % 3], turn: 90 + (i % 4) * 45 }
})

// Everything is driven by one value going from 0 to 1, so it's cheap to run.
export function Burst({ look, x, y, size, delay }) {
  const flown = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const show = Animated.timing(flown, {
      toValue: 1,
      delay,
      duration: 950,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    })
    show.start()
    return () => show.stop()
  }, [])
  const { ring, sparks } = PALETTES[look]
  const at = (outputRange, inputRange = [0, 1]) => flown.interpolate({ inputRange, outputRange })
  const round = { position: 'absolute', width: size, height: size, borderRadius: size / 2 }
  return (
    <View style={[styles.layer, { left: x, top: y, width: size, height: size }]}>
      <Animated.View
        style={[round, { backgroundColor: ring, opacity: at([0, 0.55, 0], [0, 0.05, 0.7]), transform: [{ scale: at([0.4, 1.9]) }] }]}
      />
      <Animated.View
        style={[
          round,
          { borderWidth: size * 0.07, borderColor: ring, opacity: at([0, 1, 0], [0, 0.05, 1]), transform: [{ scale: at([0.5, 2.9]) }] },
        ]}
      />
      {SPARKS.map((spark, i) => {
        const across = spark.size * size
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: (size - across) / 2,
              top: (size - across) / 2,
              width: across,
              height: across,
              borderRadius: across * 0.25,
              backgroundColor: sparks[i % sparks.length],
              opacity: at([0, 1, 1, 0], [0, 0.04, 0.8, 1]),
              transform: [
                { translateX: at([0, spark.x * size]) },
                { translateY: at([0, spark.y * size]) },
                { rotate: at(['45deg', `${45 + spark.turn}deg`]) },
                { scale: at([1.2, 0.4]) },
              ],
            }}
          />
        )
      })}
    </View>
  )
}

// A word that pops up over the square and leaves again.
export function Shout({ text, x, y, size, board, delay }) {
  const shown = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const show = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(shown, { toValue: 1, friction: 6, tension: 170, useNativeDriver: true }),
      Animated.delay(650),
      Animated.timing(shown, { toValue: 2, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ])
    show.start()
    return () => show.stop()
  }, [])
  const width = size * 2.3
  const height = size * 0.56
  // Above the square, or below it on the top row.
  const top = y < size ? y + size * 1.12 : y - height - size * 0.12
  return (
    <Animated.View
      style={[
        styles.shout,
        {
          left: Math.max(4, Math.min(board - width - 4, x + size / 2 - width / 2)),
          top,
          width,
          height,
          borderRadius: height / 2,
          opacity: shown.interpolate({ inputRange: [0, 0.4, 1, 2], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }),
          transform: [
            { translateY: shown.interpolate({ inputRange: [0, 1, 2], outputRange: [size * 0.35, 0, -size * 0.3] }) },
            { scale: shown.interpolate({ inputRange: [0, 1, 2], outputRange: [0.5, 1, 0.9] }) },
          ],
        },
      ]}
    >
      <Text style={[styles.shoutText, { fontSize: size * 0.31 }]} allowFontScaling={false}>
        {text}
      </Text>
    </Animated.View>
  )
}

// Drops onto the winning king and stays there.
export function Crown({ x, y, size, delay }) {
  const down = useRef(new Animated.Value(0)).current
  const shown = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const show = Animated.parallel([
      Animated.timing(shown, { toValue: 1, duration: 90, delay, useNativeDriver: true }),
      Animated.timing(down, { toValue: 1, duration: 560, delay, easing: Easing.bounce, useNativeDriver: true }),
    ])
    show.start()
    return () => show.stop()
  }, [])
  const width = size * 0.56
  return (
    <Animated.View
      style={[
        styles.layer,
        {
          left: x + (size - width) / 2,
          top: y - size * 0.1,
          opacity: shown,
          transform: [
            { translateY: down.interpolate({ inputRange: [0, 1], outputRange: [-size * 1.3, 0] }) },
            { rotate: down.interpolate({ inputRange: [0, 1], outputRange: ['-26deg', '0deg'] }) },
          ],
        },
      ]}
    >
      <Svg width={width} height={width * 0.72} viewBox="0 0 50 36">
        <Path
          d="M4 9L15 18 25 4 35 18 46 9 42 32H8Z"
          fill="#e9bd5e"
          stroke="#12343b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <Path d="M9.5 27H40.5" stroke="#c98a2b" strokeWidth="3.4" strokeLinecap="round" />
      </Svg>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', zIndex: 15 },
  shout: {
    position: 'absolute',
    zIndex: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2f7fd0',
  },
  shoutText: { color: '#fff', fontWeight: 600 },
})
