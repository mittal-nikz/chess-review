import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, PanResponder, StyleSheet, Text, View } from 'react-native'
import Svg, { Line, Polygon, SvgXml } from 'react-native-svg'
import { PIECES } from '../pieces'
import { CategoryIcon } from './Icons'
import { colors } from '../theme'

const FILES = 'abcdefgh'

// { e4: 'wP', ... } from a FEN.
function placement(fen) {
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

// Gives each piece a key that follows it from square to square, so a move
// slides instead of one piece vanishing and another appearing.
function useTrackedPieces(squares) {
  const memory = useRef({ pieces: [], next: 1 })
  return useMemo(() => {
    const before = memory.current.pieces
    const used = new Set()
    const pieces = []
    const unmatched = []
    for (const [square, type] of Object.entries(squares)) {
      const same = before.find((p) => p.square === square && p.type === type)
      if (same) {
        used.add(same.key)
        pieces.push(same)
      } else unmatched.push([square, type])
    }
    for (const [square, type] of unmatched) {
      const from = before
        .filter((p) => p.type === type && !used.has(p.key))
        .sort((a, b) => distance(a.square, square) - distance(b.square, square))[0]
      const key = from ? from.key : memory.current.next++
      used.add(key)
      pieces.push({ key, type, square })
    }
    memory.current.pieces = pieces
    return pieces.slice().sort((a, b) => a.key - b.key)
  }, [squares])
}

const Sprite = memo(function Sprite({ type, x, y, size, lifted, register, id }) {
  const position = useRef(new Animated.ValueXY({ x, y })).current
  useEffect(() => register(id, position), [])
  useEffect(() => {
    Animated.timing(position, {
      toValue: { x, y },
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start()
  }, [x, y])
  return (
    <Animated.View
      style={[
        styles.sprite,
        { width: size, height: size, transform: position.getTranslateTransform() },
        lifted && styles.lifted,
      ]}
    >
      <SvgXml xml={PIECES[type]} width={size} height={size} />
    </Animated.View>
  )
})

function Arrow({ from, to, size, centre }) {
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
        stroke={colors.arrow}
        strokeWidth={size * 0.17}
        strokeLinecap="round"
      />
      <Polygon points={`${tipX},${tipY} ${side(Math.PI / 2)} ${side(-Math.PI / 2)}`} fill={colors.arrow} />
    </Svg>
  )
}

export default function Board({
  fen,
  width,
  orientation,
  highlights,
  targets = [],
  arrow,
  badge,
  canDrag,
  onSquarePress,
  onDrop,
}) {
  const size = width / 8
  const squares = useMemo(() => placement(fen), [fen])
  const pieces = useTrackedPieces(squares)
  const [dragKey, setDragKey] = useState(null)
  const positions = useRef(new Map())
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
  latest.current = { squareAt, origin, pieces, size, canDrag, onSquarePress, onDrop }

  const register = useRef((key, position) => {
    positions.current.set(key, position)
    return () => positions.current.delete(key)
  }).current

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
        positions.current
          .get(d.piece.key)
          ?.setValue({ x: d.x + gesture.dx - half, y: d.y + gesture.dy - half * 1.6 })
      },
      onPanResponderRelease: (e, gesture) => {
        const d = drag.current
        drag.current = null
        if (!d?.square) return
        const { squareAt: at, origin: start, size: s } = latest.current
        if (!d.moving) return latest.current.onSquarePress?.(d.square)
        setDragKey(null)
        const target = at(d.x + gesture.dx, d.y + gesture.dy - s * 0.3)
        if (!target || !latest.current.onDrop?.(d.square, target)) {
          const [x, y] = start(d.square)
          Animated.timing(positions.current.get(d.piece.key), {
            toValue: { x, y },
            duration: 150,
            useNativeDriver: true,
          }).start()
        }
      },
    })
  ).current

  return (
    <View
      style={{ width, height: width }}
      accessible
      accessibilityLabel={`Chessboard, ${orientation} at the bottom`}
      {...responder.panHandlers}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {/* Squares can land a pixel apart on some screens; the light backing
            keeps that from showing as a dark line. */}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.lightSquare }]}>
          {Array.from({ length: 8 }, (_, row) => (
            <View key={row} style={styles.row}>
              {Array.from({ length: 8 }, (_, col) => {
                const square = `${FILES[flipped ? 7 - col : col]}${flipped ? row + 1 : 8 - row}`
                const dark = (col + row) % 2 === 1
                const ink = { color: dark ? colors.lightSquare : colors.darkSquare }
                return (
                  <View
                    key={square}
                    style={[styles.square, { backgroundColor: dark ? colors.darkSquare : colors.lightSquare }]}
                  >
                    {highlights?.[square] && (
                      <View style={[StyleSheet.absoluteFill, { backgroundColor: highlights[square] }]} />
                    )}
                    {col === 0 && <Text style={[styles.rank, ink]}>{square[1]}</Text>}
                    {row === 7 && <Text style={[styles.file, ink]}>{square[0]}</Text>}
                  </View>
                )
              })}
            </View>
          ))}
        </View>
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
              lifted={dragKey === piece.key}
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
        {arrow && <Arrow from={arrow.from} to={arrow.to} size={size} centre={centre} />}
        {badge && (
          <View
            style={[
              styles.badge,
              {
                left: origin(badge.square)[0] + size * 0.58,
                top: origin(badge.square)[1] - size * 0.08,
              },
            ]}
          >
            <CategoryIcon category={badge.category} size={size * 0.5} />
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row' },
  square: { flex: 1 },
  sprite: { position: 'absolute', left: 0, top: 0 },
  lifted: { zIndex: 30, elevation: 8 },
  rank: { position: 'absolute', top: 1, left: 2, fontSize: 9, fontWeight: '700' },
  file: { position: 'absolute', bottom: 0, right: 3, fontSize: 9, fontWeight: '700' },
  badge: { position: 'absolute', zIndex: 20 },
})
