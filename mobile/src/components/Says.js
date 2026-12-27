// The coach and what he's saying, in a speech bubble just above the board.
import { useLayoutEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Coach from './Coach'
import Text from './Text'
import { colors, round } from '../theme'

// Larger words when there's room for them, smaller ones on a small phone.
const ROOMY = 250
const TIGHT = 215

export default function Says({ text, note, mood, height, children }) {
  const shown = useRef(new Animated.Value(0)).current
  const before = useRef('')
  useLayoutEffect(() => {
    // Never fully hidden between two sentences, so it doesn't flicker.
    shown.setValue(before.current ? 0.3 : 0)
    before.current = text
    Animated.timing(shown, { toValue: 1, duration: 230, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [text])
  return (
    <View style={styles.row}>
      <Coach size={62} mood={mood} beat={text} />
      {text ? (
        <Animated.View
          style={[styles.bubble, { opacity: shown, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }]}
          accessibilityLiveRegion="polite"
        >
          <View style={styles.tail} />
          {note && <Text style={styles.note}>{note}</Text>}
          <Text style={[styles.text, height > ROOMY && styles.large, height < TIGHT && styles.smaller]}>{text}</Text>
          {children}
        </Animated.View>
      ) : null}
    </View>
  )
}

const TAIL = 15
const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 16, paddingHorizontal: 20, paddingBottom: 18 },
  bubble: { flex: 1, gap: 3, paddingHorizontal: 18, paddingVertical: 15, borderRadius: round(22), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line },
  // A square on its corner, half of it behind the bubble's edge.
  tail: {
    position: 'absolute',
    left: -TAIL / 2 - 0.5,
    bottom: 26,
    width: TAIL,
    height: TAIL,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    transform: [{ rotate: '45deg' }],
  },
  note: { color: colors.muted, fontSize: 13, lineHeight: 17 },
  text: { fontSize: 18, lineHeight: 25, letterSpacing: -0.2 },
  large: { fontSize: 20, lineHeight: 28 },
  smaller: { fontSize: 16.5, lineHeight: 22 },
})
