// The game's moves in one row under the graph. The row slides so that the move
// being reviewed is always below the graph's marker, inside a soft highlight.
import { memo, useMemo } from 'react'
import { Animated, PixelRatio, StyleSheet, View } from 'react-native'
import Text from './Text'
import { colors } from '../theme'

export const STRIP_HEIGHT = 34
const SPACE = 13
const PILL = 60
const PADDING = 9

// About how wide each letter is at this size. Words are centred in their place,
// so being a little off doesn't show.
const LETTERS = { '.': 4, ' ': 4, '-': 6, x: 7.5, f: 5, N: 10.5, Q: 11.5, R: 9.5, K: 9.5, B: 9.5, O: 11.5, '#': 9.5 }
const widthOf = (word) => [...word].reduce((sum, letter) => sum + (LETTERS[letter] ?? 8.3), 0) * Math.min(1.15, PixelRatio.getFontScale())

// `xs` is where the marker is after each move, measured from `edge`.
function arrange(moves, xs, width, edge) {
  let x = edge
  const words = moves.map((move, i) => {
    const text = i % 2 === 0 ? `${i / 2 + 1}. ${move.san}` : move.san
    const word = { text, x, width: widthOf(text) }
    x += word.width + SPACE
    return word
  })
  const furthest = Math.min(0, width - (x - SPACE + edge))
  const stops = xs.map((marker, ply) => {
    const word = words[Math.min(words.length, Math.max(1, ply)) - 1]
    const centre = word.x + word.width / 2
    const slide = Math.max(furthest, Math.min(0, marker + edge - centre))
    return { slide, pill: centre + slide, stretch: (word.width + PADDING * 2) / PILL }
  })
  return { words, stops, long: x - SPACE + edge }
}

const Words = memo(function Words({ words }) {
  return words.map((word, i) => (
    <Text key={i} number numberOfLines={1} ellipsizeMode="clip" style={[styles.word, { left: word.x - 6, width: word.width + 12 }]}>
      {word.text}
    </Text>
  ))
})

// `at` is the marker's place, counted in moves. A tap picks a move.
export default memo(function MoveStrip({ moves, xs, at, width, edge, now, onPick }) {
  const { words, stops, long } = useMemo(() => arrange(moves, xs, width, edge), [moves, xs, width, edge])
  const follow = useMemo(() => {
    const inputRange = stops.map((_, ply) => ply)
    const along = (key) => at.interpolate({ inputRange, outputRange: stops.map((stop) => stop[key]), extrapolate: 'clamp' })
    return { slide: along('slide'), pill: along('pill'), stretch: along('stretch') }
  }, [stops, at])
  const pick = (e) => {
    const x = (e.nativeEvent.locationX ?? e.nativeEvent.offsetX) - stops[now].slide
    const i = words.findIndex((word) => x < word.x + word.width + SPACE / 2)
    onPick(i < 0 ? words.length : i + 1)
  }
  return (
    <View
      style={[styles.strip, { width }]}
      accessible
      accessibilityLabel="The moves of the game"
      onStartShouldSetResponder={() => !!onPick}
      onResponderRelease={pick}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View style={[styles.pill, { transform: [{ translateX: follow.pill }, { scaleX: follow.stretch }] }]} />
        <Animated.View style={[styles.row, { width: long, transform: [{ translateX: follow.slide }] }]}>
          <Words words={words} />
        </Animated.View>
      </View>
    </View>
  )
})

const styles = StyleSheet.create({
  strip: { height: STRIP_HEIGHT, overflow: 'hidden', userSelect: 'none' },
  row: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  word: { position: 'absolute', top: 7, textAlign: 'center', color: colors.onSky, fontSize: 14, lineHeight: 20 },
  pill: {
    position: 'absolute',
    left: -PILL / 2,
    top: 4,
    width: PILL,
    height: 26,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
})
