// A player next to the board: the name, the pieces they've taken, and by how
// many points they're ahead.
import { memo, useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import { Piece } from './Board'
import Text from './Text'
import { colors } from '../theme'

export const SIDE_HEIGHT = 24
const SIZE = 20
// Pieces of one kind overlap, so that a whole army fits.
const SPACE = { p: { same: 7, next: 14 }, other: { same: 10, next: 18 } }
// A taken piece arrives here as it leaves the board.
const LANDS = 170
// Room for the points: as much as "+39".
const LEAD = { gap: 7, width: 30 }
const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' }

const move = (value, toValue, duration, more) =>
  Animated.timing(value, { toValue, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true, ...more })

// Something in the row that slides along when a piece comes in before it.
function Slot({ x, fresh, delay, children }) {
  const left = useRef(new Animated.Value(x)).current
  const shown = useRef(new Animated.Value(fresh ? 0 : 1)).current
  useEffect(() => {
    if (fresh) move(shown, 1, 200, { delay, easing: Easing.out(Easing.back(1.8)) }).start()
  }, [])
  useEffect(() => {
    move(left, x, 200).start()
  }, [x])
  return (
    <Animated.View
      style={[
        styles.slot,
        {
          opacity: shown.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [{ translateX: left }, { scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

function spoken(name, taken, lead) {
  const kinds = [...new Set(taken)].map((kind) => {
    const count = taken.split(kind).length - 1
    return `${count} ${NAMES[kind]}${count > 1 ? 's' : ''}`
  })
  const ahead = lead > 0 ? `, ahead by ${lead} point${lead > 1 ? 's' : ''}` : ''
  return `${name} has taken ${kinds.join(', ') || 'nothing'}${ahead}`
}

// `color` is this player's, and `taken` are the other side's pieces, like
// "ppn". `lands` is when the taking piece touches down, if that's later.
export default memo(function Side({ name, color, taken, lead, width, lands = LANDS }) {
  const started = useRef(false)
  useEffect(() => {
    started.current = true
  }, [])
  const theirs = color === 'w' ? 'b' : 'w'
  let end = 0
  const pieces = [...taken].map((kind, i) => {
    const space = SPACE[kind] ?? SPACE.other
    const x = taken[i - 1] === kind ? end - space.next + space.same : end
    end = x + space.next
    return { kind, x, id: `${kind}${i - taken.indexOf(kind)}` }
  })
  return (
    <View style={[styles.side, { width }]} accessible accessibilityLabel={spoken(name, taken, lead)}>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <View style={{ height: SIDE_HEIGHT, width: end + LEAD.gap + LEAD.width }}>
        {pieces.map(({ kind, x, id }) => (
          <Slot key={id} x={x} fresh={started.current} delay={lands}>
            <Piece type={theirs + kind.toUpperCase()} size={SIZE} beside />
          </Slot>
        ))}
        {lead > 0 && (
          <Slot key="lead" x={end + (end ? LEAD.gap : 0)} fresh={started.current} delay={lands}>
            <Text number style={styles.lead}>
              +{lead}
            </Text>
          </Slot>
        )}
      </View>
    </View>
  )
})

const styles = StyleSheet.create({
  side: { height: SIDE_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 8 },
  // A long name makes way for the pieces.
  name: { flexShrink: 1, color: colors.muted, fontSize: 13.5, fontWeight: 600 },
  slot: { position: 'absolute', left: 0, top: 0, height: SIDE_HEIGHT, justifyContent: 'center' },
  lead: { color: colors.muted, fontSize: 13.5, fontWeight: 600 },
})
