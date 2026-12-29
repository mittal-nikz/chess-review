import { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, PanResponder, StyleSheet, View } from 'react-native'
import Svg, { Line, Polygon, SvgAst, parse } from 'react-native-svg'
import { LOOKS } from '../looks'
import { PIECES } from '../pieces'
import { Burst, Crown, Shout } from './BoardEffects'
import { CategoryIcon } from './Icons'
import { Star } from './Stars'
import Text from './Text'
import { colors, look, round } from '../theme'

const FILES = 'abcdefgh'

// Each drawing is read once for every look, not once per piece.
const drawings = {}
const FIRST = LOOKS.teal.pieces
function drawing(id, type, beside) {
  const paints = (beside && LOOKS[id].beside) || LOOKS[id].pieces
  return (drawings[id + type + (beside ? ' beside' : '')] ??= parse(Object.keys(FIRST).reduce((xml, part) => xml.replaceAll(FIRST[part], paints[part]), PIECES[type])))
}
// `beside` is for one that's on the page instead of the board.
export const Piece = memo(function Piece({ type, size, of = look.id, beside }) {
  return <SvgAst ast={drawing(of, type, beside)} override={{ width: size, height: size }} />
})

// { e4: 'wP', ... } from a FEN.
export function placement(fen) {
  const squares = {}
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let file = 0
      for (const ch of row) {
        if (/\d/.test(ch)) file += Number(ch)
        else {
          const color = ch === ch.toUpperCase() ? 'w' : 'b'
          squares[`${FILES[file]}${8 - r}`] = color + ch.toUpperCase()
          file += 1
        }
      }
    })
  return squares
}

const distance = (a, b) => Math.hypot(a.charCodeAt(0) - b.charCodeAt(0), a[1] - b[1])

// A pawn on its last step and the piece it became, whichever way we're stepping.
function promotes(a, b) {
  const pawn = a.type[1] === 'P'
  if (a.type[0] !== b.type[0] || pawn === (b.type[1] === 'P')) return false
  const lastRank = a.type[0] === 'w' ? 8 : 1
  const [from, to] = pawn ? [a, b] : [b, a]
  return (
    Number(to.square[1]) === lastRank &&
    Math.abs(from.square[1] - lastRank) === 1 &&
    Math.abs(from.square.charCodeAt(0) - to.square.charCodeAt(0)) <= 1
  )
}

// Gives each piece a key that follows it from square to square, so a move
// slides instead of one piece vanishing and another appearing. `turn` counts
// the positions shown, a piece's `hop` is the turn it last moved on, and `gone`
// lists the pieces just taken.
function useTrackedPieces(squares) {
  const memory = useRef({ squares: null, next: 1, turn: 0, all: [], pieces: [], gone: [] })
  return useMemo(() => {
    const last = memory.current
    if (last.squares === squares) return last
    const before = last.all
    const turn = last.turn + 1
    let next = last.next
    const used = new Set()
    const all = []
    const unmatched = []
    for (const [square, type] of Object.entries(squares)) {
      const same = before.find((p) => p.square === square && p.type === type)
      if (same) {
        used.add(same.key)
        all.push(same)
      } else unmatched.push({ square, type })
    }
    const nearest = (piece, matches) =>
      before
        .filter((p) => !used.has(p.key) && matches(p))
        .sort((a, b) => distance(a.square, piece.square) - distance(b.square, piece.square))[0]
    const moved = []
    for (const piece of unmatched) {
      const from = nearest(piece, (p) => p.type === piece.type) ?? nearest(piece, (p) => promotes(p, piece))
      const key = from ? from.key : next++
      used.add(key)
      const now = { ...piece, key, hop: 0, fresh: !from && before.length > 0 }
      if (from) moved.push(now)
      all.push(now)
    }
    // One move (or castling) is worth showing off. After a jump of many moves,
    // the pieces just slide to their places.
    const single = moved.length <= 2
    if (single) for (const piece of moved) piece.hop = turn
    memory.current = {
      squares,
      next,
      turn,
      all,
      pieces: all.slice().sort((a, b) => a.key - b.key),
      gone: single && moved.length > 0 ? before.filter((p) => !used.has(p.key)) : [],
    }
    return memory.current
  }, [squares])
}

// How long a move takes. The badge and the taken piece are timed to it.
const MOVE_MS = 260
const GLIDE = Easing.bezier(0.25, 0.1, 0.1, 1)
const MATED = 'rgba(201, 71, 58, 0.62)'
// How high a dragged piece is held, compared with one making a move.
const HELD = 3
// Special moves take their time. This is when the piece touches down.
export const LANDS_AT = { brilliant: 600, mate: 480 }

const native = (value, toValue, duration, more) =>
  Animated.timing(value, { toValue, duration, useNativeDriver: true, ...more })

const Sprite = memo(function Sprite({ type, x, y, size, hop, fresh, moved, lifted, leap, fallen, fallsAfter, register, id }) {
  const position = useRef(new Animated.ValueXY({ x, y })).current
  const lift = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(fresh ? 0 : 1)).current
  const fall = useRef(new Animated.Value(0)).current
  const was = useRef({ hop, lifted: false })
  // Knights jump, so they rise higher.
  const rise = type[1] === 'N' ? 0.16 : 0.09

  useEffect(() => register(id, { position, lift }), [])
  useEffect(() => {
    if (fresh) native(opacity, 1, 160, { delay: 60 }).start()
  }, [])
  useEffect(() => {
    const { hop: hopped, lifted: held } = was.current
    was.current = { hop, lifted }
    if (lifted) {
      native(lift, HELD, 90).start()
      return
    }
    // Let go: it's already under the finger, so it only has to settle.
    if (held) {
      native(position, { x, y }, 120, { easing: Easing.out(Easing.quad) }).start()
      native(lift, 0, 120).start()
      return
    }
    if (hop > hopped && leap === 'brilliant') {
      // A high, slow leap that lands with a thump.
      const top = 0.34 / rise
      native(position, { x, y }, LANDS_AT.brilliant, { easing: Easing.bezier(0.45, 0, 0.35, 1) }).start()
      Animated.sequence([
        native(lift, top, 300, { easing: Easing.out(Easing.cubic) }),
        native(lift, -0.1 / rise, 300, { easing: Easing.in(Easing.cubic) }),
        Animated.spring(lift, { toValue: 0, friction: 4, tension: 200, useNativeDriver: true }),
      ]).start()
      return
    }
    if (hop > hopped && leap === 'mate') {
      native(position, { x, y }, LANDS_AT.mate, { easing: Easing.inOut(Easing.cubic) }).start()
      Animated.sequence([
        native(lift, 1.6, 180, { easing: Easing.out(Easing.quad) }),
        native(lift, 0, 300, { easing: Easing.in(Easing.quad) }),
      ]).start()
      return
    }
    native(position, { x, y }, MOVE_MS, { easing: GLIDE }).start()
    if (hop > hopped) {
      Animated.sequence([
        native(lift, 1, 80, { easing: Easing.out(Easing.quad) }),
        native(lift, 0, MOVE_MS - 80, { easing: Easing.in(Easing.quad) }),
      ]).start()
    }
  }, [x, y, hop, lifted])
  // The losing king wobbles, tips over and settles on its side.
  useEffect(() => {
    if (!fallen) {
      native(fall, 0, 150).start()
      return undefined
    }
    const topple = Animated.sequence([
      Animated.delay(fallsAfter),
      native(fall, -0.09, 120, { easing: Easing.out(Easing.quad) }),
      native(fall, 1, 300, { easing: Easing.in(Easing.quad) }),
      native(fall, 0.88, 90, { easing: Easing.out(Easing.quad) }),
      native(fall, 1, 90, { easing: Easing.in(Easing.quad) }),
    ])
    topple.start()
    return () => topple.stop()
  }, [fallen])

  const height = (from, to) => lift.interpolate({ inputRange: [0, 1], outputRange: [from, to] })
  return (
    <Animated.View
      style={[
        styles.sprite,
        { width: size, height: size, opacity, transform: position.getTranslateTransform() },
        moved && styles.moved,
        lifted && styles.lifted,
      ]}
    >
      <Animated.View
        style={[
          styles.shadow,
          {
            left: size * 0.17,
            top: size * 0.72,
            width: size * 0.66,
            height: size * 0.24,
            borderRadius: size * 0.33,
            opacity: lift.interpolate({ inputRange: [0, 1, HELD], outputRange: [0, 0.28, 0.34], extrapolate: 'clamp' }),
          },
        ]}
      />
      <Animated.View
        style={{
          transform: [
            { translateY: height(0, -rise * size) },
            { scale: height(1, 1 + rise) },
            { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.1] }) },
            { rotate: fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) },
          ],
        }}
      >
        <Piece type={type} size={size} />
      </Animated.View>
    </Animated.View>
  )
})

// A taken piece, shrinking away as the other one lands on it.
function Taken({ type, x, y, size, delay }) {
  const left = useRef(new Animated.Value(1)).current
  useEffect(() => {
    native(left, 0, 150, { delay }).start()
  }, [])
  const scale = left.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] })
  return (
    <Animated.View style={[styles.sprite, { left: x, top: y, opacity: left, transform: [{ scale }] }]}>
      <Piece type={type} size={size} />
    </Animated.View>
  )
}

// The board itself never changes during a game, so it's drawn once.
const Squares = memo(function Squares() {
  return (
    // Squares can land a pixel apart on some screens; the light backing keeps
    // that from showing as a dark line.
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.lightSquare }]}>
      {Array.from({ length: 8 }, (_, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: 8 }, (_, col) => (
            <View
              key={col}
              style={[styles.square, { backgroundColor: (col + row) % 2 ? colors.darkSquare : colors.lightSquare }]}
            />
          ))}
        </View>
      ))}
    </View>
  )
})

const Labels = memo(function Labels({ flipped, size }) {
  const ink = (dark) => ({ color: dark ? colors.lightSquare : colors.darkSquare })
  return (
    <View style={StyleSheet.absoluteFill}>
      {Array.from({ length: 8 }, (_, i) => (
        <Text key={i} style={[styles.label, ink(i % 2 === 1), { left: 5, top: i * size + (i ? 2 : 5) }]}>
          {flipped ? i + 1 : 8 - i}
        </Text>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Text key={i} style={[styles.label, ink(i % 2 === 0), { right: (7 - i) * size + (i === 7 ? 6 : 3), bottom: 2 }]}>
          {FILES[flipped ? 7 - i : i]}
        </Text>
      ))}
    </View>
  )
})

// A coloured square. The one a piece lands on springs into place.
function Highlight({ color, landing, x, y, size, delay }) {
  const shown = useRef(new Animated.Value(0)).current
  const grown = useRef(new Animated.Value(landing ? 0 : 1)).current
  useEffect(() => {
    native(shown, 1, 110, { delay: landing ? delay : 0 }).start()
    if (landing) Animated.spring(grown, { toValue: 1, friction: 6, tension: 150, delay: delay + 40, useNativeDriver: true }).start()
  }, [])
  const scale = grown.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] })
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        backgroundColor: color,
        opacity: shown,
        transform: [{ scale }],
      }}
    />
  )
}

// How good the move was, spinning in as the piece lands.
function Badge({ category, x, y, size, delay }) {
  const shown = useRef(new Animated.Value(0)).current
  const turned = useRef(new Animated.Value(0)).current
  useEffect(() => {
    native(shown, 1, 80, { delay }).start()
    Animated.spring(turned, { toValue: 1, friction: 5, tension: 170, delay, useNativeDriver: true }).start()
  }, [])
  const scale = turned.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] })
  const rotate = turned.interpolate({ inputRange: [0, 1], outputRange: ['-24deg', '0deg'] })
  return (
    <Animated.View
      style={[
        styles.badge,
        { left: x + size * 0.58, top: y - size * 0.08, opacity: shown, transform: [{ rotate }, { scale }] },
      ]}
    >
      <CategoryIcon category={category} size={size * 0.52} ring />
    </Animated.View>
  )
}

// Fades in once the move has been seen.
function FadeIn({ delay, children }) {
  const shown = useRef(new Animated.Value(0)).current
  useEffect(() => {
    native(shown, 1, 160, { delay }).start()
  }, [])
  return <Animated.View style={[StyleSheet.absoluteFill, styles.marks, { opacity: shown }]}>{children}</Animated.View>
}

function Arrow({ from, to, color = colors.arrow, size, centre }) {
  const [x1, y1] = centre(from)
  const [x2, y2] = centre(to)
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = size * 0.38
  const tipX = x2 - Math.cos(angle) * size * 0.1
  const tipY = y2 - Math.sin(angle) * size * 0.1
  const baseX = tipX - Math.cos(angle) * head
  const baseY = tipY - Math.sin(angle) * head
  const side = (turn) =>
    `${baseX + Math.cos(angle + turn) * head * 0.62},${baseY + Math.sin(angle + turn) * head * 0.62}`
  return (
    <Svg width={size * 8} height={size * 8} style={StyleSheet.absoluteFill}>
      <Line
        x1={x1 + Math.cos(angle) * size * 0.3}
        y1={y1 + Math.sin(angle) * size * 0.3}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={size * 0.17}
        strokeLinecap="round"
      />
      <Polygon points={`${tipX},${tipY} ${side(Math.PI / 2)} ${side(-Math.PI / 2)}`} fill={color} />
    </Svg>
  )
}

export default function Board({
  fen,
  width,
  orientation,
  highlights,
  landing,
  targets = [],
  arrow,
  arrows = arrow ? [arrow] : [],
  badge,
  stars = [],
  effect,
  mated,
  canDrag,
  onSquarePress,
  onDrop,
  onDropOutside,
}) {
  const size = width / 8
  const squares = useMemo(() => placement(fen), [fen])
  const { pieces, gone, turn } = useTrackedPieces(squares)
  const [dragKey, setDragKey] = useState(null)
  // Each piece's animated values, so the board can move them directly.
  const sprites = useRef(new Map())
  const calm = useRef(false)
  const drag = useRef(null)
  const latest = useRef({})

  const flipped = orientation === 'black'
  const origin = (square) => {
    const file = FILES.indexOf(square[0])
    const rank = Number(square[1])
    return [(flipped ? 7 - file : file) * size, (flipped ? rank - 1 : 8 - rank) * size]
  }
  const centre = (square) => origin(square).map((v) => v + size / 2)
  const squareAt = (x, y) => {
    const col = Math.floor(x / size)
    const row = Math.floor(y / size)
    if (col < 0 || col > 7 || row < 0 || row > 7) return null
    return `${FILES[flipped ? 7 - col : col]}${flipped ? row + 1 : 8 - row}`
  }
  latest.current = { squareAt, pieces, size, canDrag, onSquarePress, onDrop, onDropOutside }

  const register = useRef((key, values) => {
    sprites.current.set(key, values)
    return () => sprites.current.delete(key)
  }).current

  // Honour the phone's "remove animations" setting.
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      calm.current = on
    }, () => {})
  }, [])

  // `effect` plays only when the special move itself has just been made, not
  // when the game is stepped back to it.
  const lander = pieces.find((p) => p.square === landing)
  const playing = effect && !calm.current && lander?.hop === turn ? effect : null
  const landsAt = playing ? LANDS_AT[playing] : MOVE_MS * 0.55

  // A brilliant move shakes the board: the pieces nearest it jump first.
  useEffect(() => {
    if (playing !== 'brilliant') return undefined
    const jumps = pieces
      .filter((piece) => piece !== lander)
      .map((piece) => {
        const away = distance(piece.square, landing)
        const { lift } = sprites.current.get(piece.key) ?? {}
        if (!lift || away > 5) return null
        const jump = Animated.sequence([
          native(lift, 1.3 - away * 0.2, 75, { delay: landsAt + away * 42, easing: Easing.out(Easing.quad) }),
          Animated.spring(lift, { toValue: 0, friction: 4, tension: 190, useNativeDriver: true }),
        ])
        jump.start()
        return { jump, lift }
      })
      .filter(Boolean)
    // Moving on early: put everyone back down.
    return () =>
      jumps.forEach(({ jump, lift }) => {
        jump.stop()
        native(lift, 0, 80).start()
      })
  }, [turn, playing])

  const kings = mated ? { lost: pieces.find((p) => p.type === `${mated}K`), won: pieces.find((p) => p.type[1] === 'K' && p.type[0] !== mated) } : null
  const falls = landsAt + 60

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent
        const { squareAt: at, pieces: all, canDrag: allowed } = latest.current
        const square = at(x, y)
        const piece = all.find((p) => p.square === square)
        drag.current = { x, y, square, piece: piece && allowed?.(square) ? piece : null, moving: false }
      },
      onPanResponderMove: (e, gesture) => {
        const d = drag.current
        if (!d?.piece) return
        if (!d.moving && Math.hypot(gesture.dx, gesture.dy) < 8) return
        if (!d.moving) {
          d.moving = true
          setDragKey(d.piece.key)
        }
        const half = latest.current.size / 2
        sprites.current
          .get(d.piece.key)
          ?.position.setValue({ x: d.x + gesture.dx - half, y: d.y + gesture.dy - half * 1.6 })
      },
      onPanResponderRelease: (e, gesture) => {
        const d = drag.current
        drag.current = null
        if (!d?.square) return
        const { squareAt: at, size: s } = latest.current
        if (!d.moving) return latest.current.onSquarePress?.(d.square)
        setDragKey(null)
        const target = at(d.x + gesture.dx, d.y + gesture.dy - s * 0.3)
        // If the move isn't allowed, the piece settles back where it was.
        if (target) latest.current.onDrop?.(d.square, target)
        else latest.current.onDropOutside?.(d.square)
      },
      // The system can take the touch away mid-drag, for a call say.
      onPanResponderTerminate: () => {
        drag.current = null
        setDragKey(null)
      },
    })
  ).current

  return (
    <View
      style={{ width, height: width, userSelect: 'none' }}
      accessible
      accessibilityLabel={`Chessboard, ${orientation} at the bottom`}
      {...responder.panHandlers}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {/* Only the squares are rounded off: pieces and effects may reach past the edge. */}
        <View style={[StyleSheet.absoluteFill, styles.rounded]}>
          <Squares />
          {Object.entries(highlights ?? {}).map(([square, color]) => {
            const [x, y] = origin(square)
            return (
              <Highlight
                key={`${turn} ${square}`}
                color={color}
                x={x}
                y={y}
                size={size}
                landing={square === landing}
                delay={playing ? landsAt - 40 : 0}
              />
            )
          })}
          {kings && (
            <Highlight
              key={`mated ${turn}`}
              color={MATED}
              x={origin(kings.lost.square)[0]}
              y={origin(kings.lost.square)[1]}
              size={size}
              landing
              delay={falls}
            />
          )}
          <Labels flipped={flipped} size={size} />
        </View>
        {stars.map((square) => {
          const [x, y] = origin(square)
          return (
            <View key={`star ${square}`} style={{ position: 'absolute', left: x + size * 0.2, top: y + size * 0.2 }}>
              <Star size={size * 0.6} />
            </View>
          )
        })}
        {gone.map(({ key, type, square }) => {
          const [x, y] = origin(square)
          return <Taken key={`taken ${key}`} type={type} x={x} y={y} size={size} delay={playing ? landsAt - 80 : 60} />
        })}
        {pieces.map((piece) => {
          const [x, y] = origin(piece.square)
          return (
            <Sprite
              key={piece.key}
              id={piece.key}
              type={piece.type}
              x={x}
              y={y}
              size={size}
              hop={piece.hop}
              fresh={piece.fresh}
              moved={piece.hop === turn}
              lifted={dragKey === piece.key}
              leap={piece === lander ? playing : null}
              fallen={piece === kings?.lost}
              fallsAfter={falls}
              register={register}
            />
          )
        })}
        {targets.map(({ square, capture }) => {
          const [x, y] = origin(square)
          const dot = capture ? size : size * 0.32
          return (
            <View
              key={square}
              style={{
                position: 'absolute',
                zIndex: styles.marks.zIndex,
                left: x + (size - dot) / 2,
                top: y + (size - dot) / 2,
                width: dot,
                height: dot,
                borderRadius: dot / 2,
                borderWidth: capture ? size * 0.09 : 0,
                borderColor: 'rgba(0,0,0,0.28)',
                backgroundColor: capture ? 'transparent' : 'rgba(0,0,0,0.28)',
              }}
            />
          )
        })}
        {arrows.map(({ from, to, color }) => (
          <FadeIn key={`arrow ${turn} ${from}${to}`} delay={playing ? landsAt + 900 : MOVE_MS * 0.8}>
            <Arrow from={from} to={to} color={color} size={size} centre={centre} />
          </FadeIn>
        ))}
        {badge && (
          <Badge
            key={`badge ${turn} ${badge.category}`}
            category={badge.category}
            x={origin(badge.square)[0]}
            y={origin(badge.square)[1]}
            size={size}
            delay={landsAt}
          />
        )}
        {playing === 'brilliant' && (
          <Fragment key={`burst ${turn}`}>
            <Burst look="brilliant" x={origin(landing)[0]} y={origin(landing)[1]} size={size} delay={landsAt - 30} />
            <Shout text="Brilliant!" x={origin(landing)[0]} y={origin(landing)[1]} size={size} board={width} delay={landsAt + 60} />
          </Fragment>
        )}
        {kings && (
          <Fragment key={`crown ${turn}`}>
            <Crown x={origin(kings.won.square)[0]} y={origin(kings.won.square)[1]} size={size} delay={falls + 480} />
            {playing === 'mate' && (
              <Burst look="mate" x={origin(kings.won.square)[0]} y={origin(kings.won.square)[1]} size={size} delay={falls + 690} />
            )}
          </Fragment>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  square: { flex: 1 },
  rounded: { borderRadius: round(16), overflow: 'hidden' },
  sprite: { position: 'absolute', left: 0, top: 0 },
  moved: { zIndex: 5 },
  lifted: { zIndex: 30, elevation: 8 },
  shadow: { position: 'absolute', backgroundColor: '#000' },
  marks: { zIndex: 10 },
  label: { position: 'absolute', fontSize: 10, fontWeight: 600 },
  badge: { position: 'absolute', zIndex: 20 },
})
