// The game as one line: your winning chances after each move. While the review
// runs, an upright marker sweeps along and the real line appears behind it, with
// restless guesses ahead. Afterwards the marker can be dragged.
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, PanResponder, Platform, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import MoveStrip, { STRIP_HEIGHT } from './MoveStrip'
import Press from './Press'
import { After, Dot, UpTo } from './Sky'
import Text from './Text'
import { alongCurve, makeCurve } from '../curve'
import { colors } from '../theme'

const LABEL = 24
const LINE = 78
export const LINE_HEIGHT = LABEL + LINE + STRIP_HEIGHT
const EDGE = 26

// Browsers have no native driver, and asking for it there stops loops repeating.
const NATIVE = Platform.OS !== 'web'
const GUESSES = 6
const EVERY_MS = 190

const Line = memo(function Line({ d, width, opacity = 1 }) {
  return (
    <Svg width={width} height={LINE}>
      <Path d={d} fill="none" stroke="#fff" strokeOpacity={opacity} strokeWidth={2.6} strokeLinejoin="round" />
    </Svg>
  )
})

// Random lines melting into one another, like the numbers below them.
const Guesses = memo(function Guesses({ width }) {
  const turn = useRef(new Animated.Value(0)).current
  const [lines] = useState(() =>
    Array.from({ length: GUESSES }, () => {
      let value = 50
      const values = Array.from({ length: 26 }, () => (value = Math.max(12, Math.min(88, value + (Math.random() - 0.5) * 46))))
      return makeCurve(values, width, LINE, { top: 6, bottom: 6 }).line
    })
  )
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: GUESSES, duration: GUESSES * EVERY_MS, easing: Easing.linear, useNativeDriver: NATIVE })
    )
    loop.start()
    return () => loop.stop()
  }, [])
  return lines.map((d, i) => {
    // The first one fades back in at the end, so the loop has no seam.
    const opacity =
      i === 0
        ? turn.interpolate({ inputRange: [0, 1, GUESSES - 1, GUESSES], outputRange: [1, 0, 0, 1] })
        : turn.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [0, 1, 0], extrapolate: 'clamp' })
    return (
      <Animated.View key={i} style={[StyleSheet.absoluteFill, { opacity }]}>
        <Line d={d} width={width} opacity={0.38} />
      </Animated.View>
    )
  })
})

// `bar` is how far the review has got (0 to 1), `spot` the move to rest at
// afterwards and `describe` what to say about a move.
export default memo(function GameLine({ values, width, bar, analysing, moves, spot, describe, onOpen }) {
  const inner = width - EDGE * 2
  const curve = useMemo(() => makeCurve(values, inner, LINE, { top: 8, bottom: 8 }), [values, inner])
  const resting = useRef(new Animated.Value(0)).current
  const [at, setAt] = useState(0)
  const [labelWidth, setLabelWidth] = useState(60)

  // Once the line is complete, the marker glides back to where the game turned.
  useEffect(() => {
    resting.setValue(curve.last)
    if (analysing) return
    setAt(spot ?? curve.last)
    Animated.timing(resting, {
      toValue: spot ?? curve.last,
      duration: 700,
      delay: 160,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [analysing])

  const marker = useMemo(
    () => (analysing ? bar.interpolate({ inputRange: [0, 1], outputRange: [0, curve.last] }) : resting),
    [analysing, bar, curve.last]
  )
  const place = useMemo(() => alongCurve(marker, curve), [marker, curve])
  const pick = useCallback((ply) => {
    setAt(ply)
    Animated.timing(resting, { toValue: ply, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [])
  // The words sit over the marker, but stay on screen near an edge.
  const labelX = place.x.interpolate({
    inputRange: [labelWidth / 2, inner - labelWidth / 2],
    outputRange: [0, inner - labelWidth],
    extrapolate: 'clamp',
  })

  const latest = useRef({})
  latest.current = { inner, last: curve.last, at }
  const responder = useRef(null)
  responder.current ??= (() => {
    let from = 0
    // The move under the finger. The screen's own `at` is a moment behind.
    let nearest = 0
    const slideTo = (x) => {
      const { inner: w, last } = latest.current
      const position = Math.max(0, Math.min(last, (x / w) * last))
      resting.setValue(position)
      nearest = Math.round(position)
      setAt(nearest)
    }
    const settle = () => Animated.timing(resting, { toValue: nearest, duration: 120, useNativeDriver: true }).start()
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // Let an up or down swipe scroll the page instead.
      onPanResponderTerminationRequest: (_, gesture) => Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderGrant: (e) => {
        // Browsers call it offsetX.
        from = e.nativeEvent.locationX ?? e.nativeEvent.offsetX
        nearest = latest.current.at
      },
      onPanResponderMove: (_, gesture) => {
        if (Math.abs(gesture.dx) > 4) slideTo(from + gesture.dx)
      },
      onPanResponderRelease: (_, gesture) => {
        slideTo(from + gesture.dx)
        settle()
      },
      onPanResponderTerminate: settle,
    })
  })()

  // While reviewing, the moves below say it all.
  const words = analysing ? { move: ' ' } : describe(at)
  return (
    <View style={{ height: LINE_HEIGHT, marginHorizontal: EDGE }}>
      <Animated.View
        style={[styles.label, { transform: [{ translateX: labelX }] }]}
        onLayout={(e) => setLabelWidth(Math.min(inner - 2, e.nativeEvent.layout.width))}
      >
        <Press
          disabled={analysing || at === 0}
          onPress={() => onOpen(at)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityHint="Opens this move on the board"
        >
          <Text number style={styles.labelText} numberOfLines={1}>
            <Text number style={styles.labelMove}>
              {words.move}
            </Text>
            {words.note ? `  ${words.note}` : ''}
          </Text>
        </Press>
      </Animated.View>
      <View
        style={{ height: LINE, marginTop: LABEL, userSelect: 'none' }}
        accessible
        accessibilityLabel="Your winning chances during the game"
        {...(analysing ? {} : responder.current.panHandlers)}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={styles.even} />
          {analysing && (
            <After x={place.x} width={inner} height={LINE}>
              <Guesses width={inner} />
            </After>
          )}
          {analysing ? (
            <UpTo x={place.x} width={inner} height={LINE}>
              <Line d={curve.line} width={inner} />
            </UpTo>
          ) : (
            <Line d={curve.line} width={inner} />
          )}
          <Animated.View style={[styles.marker, { transform: [{ translateX: place.x }] }]} />
          <Animated.View style={[styles.dot, { transform: [{ translateX: place.x }, { translateY: place.y }] }]}>
            <Dot size={13} />
          </Animated.View>
        </View>
      </View>
      {moves.length > 0 && (
        <View style={{ marginLeft: -EDGE }}>
          <MoveStrip
            moves={moves}
            xs={curve.xs}
            at={marker}
            width={width}
            edge={EDGE}
            now={analysing ? 0 : at}
            onPick={analysing ? undefined : pick}
          />
        </View>
      )}
    </View>
  )
})

const styles = StyleSheet.create({
  label: { position: 'absolute', left: 0, top: 0 },
  labelText: { color: 'rgba(255, 255, 255, 0.88)', fontSize: 14 },
  labelMove: { color: colors.onSky, fontSize: 14, fontWeight: 600 },
  even: { position: 'absolute', left: 0, right: 0, top: LINE / 2, height: 1, backgroundColor: 'rgba(255, 255, 255, 0.22)' },
  marker: { position: 'absolute', left: -0.75, top: 0, bottom: 0, width: 1.5, borderRadius: 1, backgroundColor: 'rgba(255, 255, 255, 0.75)' },
  dot: { position: 'absolute', left: 0, top: 0 },
})
