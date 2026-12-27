// All the moves in one row, with the one on the board marked.
import { memo, useEffect, useRef } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import Press from './Press'
import Text from './Text'
import { colors } from '../theme'

export const ROW_HEIGHT = 46

// `first` is how many half moves came before these, when the game didn't start
// from the beginning.
export default memo(function MoveRow({ sans, ply, first = 0, width, onPick }) {
  const row = useRef(null)
  const places = useRef([]).current
  const show = (animated) => {
    const place = places[Math.max(0, ply - 1)]
    if (place) row.current?.scrollTo({ x: Math.max(0, place.x + place.width / 2 - width / 2), animated })
  }
  useEffect(() => show(true), [ply, sans])
  const label = (san, i) => {
    const at = first + i
    if (at % 2 === 0) return `${at / 2 + 1}. ${san}`
    return i ? san : `${(at + 1) / 2}… ${san}`
  }
  return (
    <ScrollView ref={row} horizontal style={{ width, height: ROW_HEIGHT, flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.line}>
      {sans.map((san, i) => {
        const on = i + 1 === ply
        return (
          <Press
            key={i}
            style={[styles.word, on && styles.wordOn]}
            onPress={() => onPick(i + 1)}
            onLayout={(e) => {
              places[i] = e.nativeEvent.layout
              if (on) show(false)
            }}
            accessibilityRole="button"
          >
            <Text number style={[styles.wordText, on && styles.wordTextOn, i >= ply && { color: colors.muted }]}>
              {label(san, i)}
            </Text>
          </Press>
        )
      })}
    </ScrollView>
  )
})

const styles = StyleSheet.create({
  line: { alignItems: 'center', gap: 2, paddingHorizontal: 16, paddingTop: 6 },
  word: { height: 32, paddingHorizontal: 9, borderRadius: 10, justifyContent: 'center' },
  wordOn: { backgroundColor: colors.soft },
  wordText: { fontSize: 15, fontWeight: 500 },
  wordTextOn: { fontWeight: 600 },
})
