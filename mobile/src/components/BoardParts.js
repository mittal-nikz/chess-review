// Everything around the board: what happened, who's better, and the graph you
// slide along to move through the game.
import { memo, useEffect, useMemo, useRef } from 'react'
import { Animated, Easing, PanResponder, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import Coach, { moodFor } from './Coach'
import Press from './Press'
import { UpTo } from './Sky'
import Text from './Text'
import { alongCurve, makeCurve } from '../curve'
import { CLASSIFICATION_INFO } from '../shared'
import { formatScore } from '../format'
import { colors } from '../theme'

const VERDICTS = {
  brilliant: 'is brilliant',
  best: 'is the best move',
  excellent: 'is excellent',
  good: 'is good',
  book: 'is a book move',
  inaccuracy: 'is inaccurate',
  mistake: 'is a mistake',
  miss: 'misses a win',
  blunder: 'is a blunder',
}
const ENDINGS = {
  won: 'That’s the game. What a finish!',
  lost: 'That’s the end of this one. Go back a few moves to see where it turned.',
}
export const IMPERFECT = new Set(['inaccuracy', 'mistake', 'miss', 'blunder'])

// What to say about the position on the board.
function describe({ exploring, move, moments, category, ending, text, betterMove, showingBetter, toSolve }) {
  if (exploring) {
    if (move.san.endsWith('#')) return { title: `${move.san} is checkmate`, body: 'Your line ends the game.', mood: 'happy' }
    return category
      ? { title: `${move.san} ${VERDICTS[category]}`, body: text, mood: moodFor(category) }
      : { title: move.san, body: 'Let me look at that…', mood: 'calm' }
  }
  if (!move) {
    return {
      title: 'Let’s look back',
      body: moments
        ? `${moments} moment${moments === 1 ? '' : 's'} decided this game. Tap Next moment, or slide along the graph.`
        : 'A steady game, with no big swings. Slide along the graph to look around.',
      mood: 'happy',
    }
  }
  if (showingBetter) {
    return { title: `${betterMove} was better`, body: `The arrow shows it, instead of ${move.san}.`, link: `Back to ${move.san}`, act: 'hide', mood: 'happy' }
  }
  if (ending) {
    return { title: `${move.san} is checkmate`, body: ENDINGS[ending], mood: ending === 'won' ? 'happy' : 'worried' }
  }
  if (toSolve) {
    return { title: `${move.san} ${VERDICTS[category]}`, body: text, link: 'Find a better move', act: 'try', other: 'Show me', mood: 'worried' }
  }
  const better = IMPERFECT.has(category) && betterMove
  return {
    title: `${move.san} ${category ? VERDICTS[category] : ''}`,
    body: text,
    link: better ? `See ${betterMove} instead` : null,
    act: 'show',
    mood: moodFor(category),
  }
}

export const Verdict = memo(function Verdict({ onShowBetter, onTryAgain, ply, ...position }) {
  const { title, body, link, act, other, mood } = describe(position)
  const beat = `${ply} ${title}`
  const shown = useRef(new Animated.Value(1)).current
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    shown.setValue(0)
    Animated.timing(shown, { toValue: 1, duration: 190, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [beat])
  const onLink = () => (act === 'try' ? onTryAgain(ply) : onShowBetter(act === 'show'))
  return (
    <View style={styles.verdict}>
      {/* Never fully hidden, so stepping through quickly doesn't flicker. */}
      <Animated.View
        style={[
          styles.words,
          {
            opacity: shown.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
            transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [5, 0] }) }],
          },
        ]}
      >
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          {title}
        </Text>
        <Text style={styles.body} numberOfLines={link ? 3 : 4}>
          {body}
        </Text>
        {link && (
          <View style={styles.links}>
            <Press onPress={onLink} hitSlop={10} style={styles.link} accessibilityRole="button">
              <Text style={styles.linkText}>{link}</Text>
            </Press>
            {other && (
              <Press onPress={() => onShowBetter(true)} hitSlop={10} style={styles.link} accessibilityRole="button">
                <Text style={[styles.linkText, styles.quiet]}>{other}</Text>
              </Press>
            )}
          </View>
        )}
      </Animated.View>
      <Coach size={50} mood={mood} beat={beat} />
    </View>
  )
})

export const BALANCE_HEIGHT = 24

// A thin bar for who's better: the filled part is your share.
export const Balance = memo(function Balance({ evaluation, chance, width }) {
  const track = Math.max(0, width - 58)
  const share = useRef(new Animated.Value(chance)).current
  useEffect(() => {
    Animated.timing(share, { toValue: chance, duration: 450, easing: Easing.bezier(0.3, 0, 0.15, 1), useNativeDriver: true }).start()
  }, [chance])
  return (
    <View style={[styles.balance, { width }]}>
      <View style={[styles.track, { width: track }]}>
        <Animated.View
          style={[
            styles.share,
            { width: track, transform: [{ translateX: share.interpolate({ inputRange: [0, 100], outputRange: [-track, 0] }) }] },
          ]}
        />
      </View>
      <Text number style={styles.score}>
        {formatScore(evaluation)}
      </Text>
    </View>
  )
})

export const SLIDER_HEIGHT = 68
const THUMB = 26
const NOTABLE = new Set(['brilliant', 'mistake', 'miss', 'blunder'])

// The game's graph, with a thumb that rides along the line. Slide it, or tap
// anywhere on it.
export const Slider = memo(function Slider({ values, ply, classifications, width, onScrub }) {
  const curve = useMemo(
    () => makeCurve(values, width, SLIDER_HEIGHT, { top: THUMB / 2, bottom: THUMB / 2 }),
    [values, width]
  )
  const at = useRef(new Animated.Value(ply)).current
  const sliding = useRef(false)
  const latest = useRef({})
  latest.current = { width, last: curve.last, onScrub, ply }
  const thumb = useMemo(() => alongCurve(at, curve), [curve])

  useEffect(() => {
    if (sliding.current) return
    Animated.timing(at, { toValue: ply, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [ply])

  const responder = useRef(null)
  responder.current ??= (() => {
    let from = 0
    const slideTo = (x) => {
      const { width: w, last, onScrub: tell, ply: now } = latest.current
      const position = Math.max(0, Math.min(last, (x / w) * last))
      at.setValue(position)
      const nearest = Math.round(position)
      if (nearest !== now) tell(nearest)
    }
    const finish = () => {
      sliding.current = false
      Animated.timing(at, { toValue: latest.current.ply, duration: 120, useNativeDriver: true }).start()
    }
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        sliding.current = true
        // Browsers call it offsetX.
        from = e.nativeEvent.locationX ?? e.nativeEvent.offsetX
        slideTo(from)
      },
      onPanResponderMove: (_, gesture) => slideTo(from + gesture.dx),
      onPanResponderRelease: finish,
      onPanResponderTerminate: finish,
    })
  })()

  return (
    <View
      style={{ width, height: SLIDER_HEIGHT, userSelect: 'none' }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Slide along the game"
      accessibilityValue={{ min: 0, max: curve.last, now: ply }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onScrub(ply + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
      {...responder.current.panHandlers}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={width} height={SLIDER_HEIGHT}>
          <Path d={curve.area} fill={colors.graph} />
        </Svg>
        <UpTo x={thumb.x} width={width} height={SLIDER_HEIGHT}>
          <Svg width={width} height={SLIDER_HEIGHT}>
            <Path d={curve.area} fill={colors.accent} />
          </Svg>
        </UpTo>
        <Svg width={width} height={SLIDER_HEIGHT} style={StyleSheet.absoluteFill}>
          {classifications.map((c, i) =>
            c && NOTABLE.has(c.category) && curve.xs[i + 1] !== undefined ? (
              <Circle
                key={i}
                cx={curve.xs[i + 1]}
                cy={curve.ys[i + 1]}
                r={4.2}
                fill={CLASSIFICATION_INFO[c.category].color}
                stroke={colors.bg}
                strokeWidth={1.8}
              />
            ) : null
          )}
        </Svg>
        <Animated.View style={[styles.thumb, { transform: [{ translateX: thumb.x }, { translateY: thumb.y }] }]} />
      </View>
    </View>
  )
})

export const NOTATION_HEIGHT = 34
const written = (move, i) => `${Math.floor(i / 2) + 1}${move.color === 'w' ? '.' : ' …'} ${move.san}`

// The move on the board, with the ones either side of it.
export const Notation = memo(function Notation({ moves, ply, category, onSelectPly }) {
  const side = (at, style) => (
    <Press style={styles.neighbour} onPress={() => onSelectPly(at)} disabled={at < 1 || at > moves.length} hitSlop={8}>
      <Text number style={[styles.neighbourText, style]} numberOfLines={1}>
        {moves[at - 1] ? written(moves[at - 1], at - 1) : ' '}
      </Text>
    </Press>
  )
  return (
    <View style={styles.notation}>
      {side(ply - 1, null)}
      <View style={styles.now}>
        {category && <View style={[styles.swatch, { backgroundColor: CLASSIFICATION_INFO[category].color }]} />}
        <Text number style={styles.current} numberOfLines={1}>
          {ply > 0 ? written(moves[ply - 1], ply - 1) : 'Start'}
        </Text>
      </View>
      {side(ply + 1, styles.right)}
    </View>
  )
})

const styles = StyleSheet.create({
  verdict: { flex: 1, alignSelf: 'stretch', maxHeight: 176, flexDirection: 'row', gap: 12, paddingHorizontal: 24, paddingTop: 4 },
  words: { flex: 1, gap: 6 },
  title: { fontSize: 27, lineHeight: 34, fontWeight: 400, letterSpacing: -0.7 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  links: { flexDirection: 'row', gap: 22 },
  link: { alignSelf: 'flex-start', paddingVertical: 2 },
  quiet: { color: colors.muted, fontWeight: 500 },
  linkText: { color: colors.accent, fontSize: 15.5, fontWeight: 600 },
  balance: { height: BALANCE_HEIGHT, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  track: { height: 7, marginTop: 5, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.graph },
  share: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 4, backgroundColor: colors.accent },
  score: { width: 50, textAlign: 'right', color: colors.muted, fontSize: 13.5, fontWeight: 500 },
  thumb: {
    position: 'absolute',
    left: -THUMB / 2,
    top: -THUMB / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: '#fff',
    elevation: 4,
  },
  notation: { height: NOTATION_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  neighbour: { flex: 1 },
  neighbourText: { color: colors.muted, fontSize: 14 },
  right: { textAlign: 'right' },
  now: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  swatch: { width: 9, height: 9, borderRadius: 5 },
  current: { fontSize: 15.5, fontWeight: 600 },
})
