// Putting a position together: tap a piece and then its square, or drag it.
import { memo, useEffect, useRef, useState } from 'react'
import { Animated, BackHandler, PanResponder, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Board, { Piece, placement } from './Board'
import Button from './Button'
import { FlipIcon, TrashIcon } from './Icons'
import PasteGame from './PasteGame'
import Press from './Press'
import Text from './Text'
import TopBar from './TopBar'
import { slideFeedback } from '../feedback'
import { START } from '../learn/lessons/setup'
import { fenOf, problemWith } from '../position'
import { colors, look, round } from '../theme'

const MARGIN = 16
const TYPES = ['K', 'Q', 'R', 'B', 'N', 'P']
const NAMES = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' }
const TRAY = 56
const PAD = 6
const HINT = 48
const BELOW = 122
const FILES = 'abcdefgh'

// The six pieces of one colour, and a tool of its own at the end. Where a piece
// is dragged to is told from the tray's top left corner.
const Tray = memo(function Tray({ color, width, held, tool: Tool, toolName, toolOn, onLayout, act }) {
  const cell = (width - PAD * 2) / 7
  const touch = useRef(null)
  const latest = useRef({})
  latest.current = { cell, act }
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent
        touch.current = { x, y, piece: TYPES[Math.floor((x - PAD) / latest.current.cell)], moving: false }
      },
      onPanResponderMove: (e, { dx, dy }) => {
        const t = touch.current
        if (!t?.piece || (!t.moving && Math.hypot(dx, dy) < 8)) return
        latest.current.act.current.drag(color, t.piece, t.x + dx, t.y + dy, !t.moving)
        t.moving = true
      },
      onPanResponderRelease: (e, { dx, dy }) => {
        const t = touch.current
        touch.current = null
        if (!t) return
        const { current: doing } = latest.current.act
        if (t.moving) doing.drop(color, t.piece, t.x + dx, t.y + dy)
        else if (t.piece) doing.take(color + t.piece)
        else doing.tool(color)
      },
      onPanResponderTerminate: () => {
        touch.current = null
        latest.current.act.current.letGo()
      },
    })
  ).current
  return (
    <View style={[styles.tray, { width }]} onLayout={onLayout} {...responder.panHandlers}>
      {TYPES.map((type) => (
        <View
          key={type}
          pointerEvents="none"
          accessible
          accessibilityRole="button"
          accessibilityLabel={`${color === 'w' ? 'White' : 'Black'} ${NAMES[type]}`}
          accessibilityState={{ selected: held === color + type }}
          onAccessibilityTap={() => act.current.take(color + type)}
          style={[styles.cell, { width: cell }, held === color + type && styles.held]}
        >
          <Piece type={color + type} size={Math.min(44, cell - 2)} />
        </View>
      ))}
      <View
        pointerEvents="none"
        accessible
        accessibilityRole="button"
        accessibilityLabel={toolName}
        accessibilityState={{ selected: toolOn }}
        onAccessibilityTap={() => act.current.tool(color)}
        style={[styles.cell, { width: cell }, toolOn && styles.held]}
      >
        <Tool size={25} color={toolOn || look.dark ? colors.ink : colors.muted} />
      </View>
    </View>
  )
})

const Chip = ({ label, on, onPress }) => (
  <Press style={[styles.chip, on && { backgroundColor: colors.accent }]} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: Boolean(on) }}>
    <Text style={[styles.chipText, on && { color: colors.onAccent }]}>{label}</Text>
  </Press>
)

// `onDone` gets { fen, moves }: the moves are only there for a pasted game.
export default function PlacePieces({ fen, flipped, onFlip, onDone, onClose }) {
  const insets = useSafeAreaInsets()
  const [squares, setSquares] = useState(() => placement(fen))
  const [turn, setTurn] = useState(fen.split(' ')[1])
  // The piece you'll put on the next square you tap, like "wN", or "erase".
  const [hand, setHand] = useState(null)
  // A piece on the board that you're about to move.
  const [picked, setPicked] = useState(null)
  const [pasting, setPasting] = useState(false)
  const [area, setArea] = useState(null)
  const [flying, setFlying] = useState(null)
  const flight = useRef(new Animated.ValueXY()).current
  const places = useRef({}).current

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => back.remove()
  }, [onClose])

  const width = area ? area.width - MARGIN * 2 : 0
  const boardSize = area ? Math.min(width, area.height - HINT - (TRAY + 8) * 2 - BELOW) : 0
  const size = boardSize / 8

  function change(next) {
    slideFeedback()
    setSquares(next)
    setPicked(null)
  }
  const without = (...gone) => Object.fromEntries(Object.entries(squares).filter(([square]) => !gone.includes(square)))
  function put(piece, square, from) {
    const rest = without(square, from)
    // There's one king of each colour, so a second one takes its place.
    if (piece[1] === 'K') for (const [at, there] of Object.entries(rest)) if (there === piece) delete rest[at]
    change({ ...rest, [square]: piece })
  }
  function pressSquare(square) {
    const there = squares[square]
    if (hand === 'erase' || (hand && there === hand)) return there && change(without(square))
    if (hand) return put(hand, square)
    if (picked && picked !== square) return put(squares[picked], square, picked)
    setPicked(there && !picked ? square : null)
  }

  // The finger's place, told from the tray's corner, on the whole page.
  const onPage = (color, x, y) => ({ x: x + (places[color]?.x ?? 0), y: y + (places[color]?.y ?? 0) })
  const act = useRef({})
  act.current = {
    take: (piece) => {
      setPicked(null)
      setHand((now) => (now === piece ? null : piece))
    },
    tool: (color) => {
      if (color === 'w') return onFlip()
      setPicked(null)
      setHand((now) => (now === 'erase' ? null : 'erase'))
    },
    drag: (color, type, x, y, first) => {
      const at = onPage(color, x, y)
      flight.setValue({ x: at.x - size / 2, y: at.y - size * 0.8 })
      if (first) setFlying(color + type)
    },
    drop: (color, type, x, y) => {
      setFlying(null)
      const at = onPage(color, x, y)
      const col = Math.floor((at.x - places.board.x) / size)
      const row = Math.floor((at.y - size * 0.3 - places.board.y) / size)
      if (col < 0 || col > 7 || row < 0 || row > 7) return
      put(color + type, `${FILES[flipped ? 7 - col : col]}${flipped ? row + 1 : 8 - row}`)
    },
    letGo: () => setFlying(null),
  }
  const placed = useRef((name) => (e) => (places[name] = e.nativeEvent.layout)).current
  const onBlack = useRef(placed('b')).current
  const onWhite = useRef(placed('w')).current

  const problem = problemWith(squares, turn)
  const hint = hand === 'erase' ? 'Tap the pieces you want to take away.' : hand ? 'Now tap the squares where it should go.' : 'Tap a piece, then tap where it should go. Or drag it.'
  function analyse() {
    const next = fenOf(squares, turn)
    // Nothing moved: go back to the game as it was.
    const same = next.split(' ').slice(0, 2).join(' ') === fen.split(' ').slice(0, 2).join(' ')
    if (same) onClose()
    else onDone({ fen: next, moves: [] })
  }

  return (
    <>
      <TopBar title="Place the pieces" onBack={onClose} />
      <View style={styles.area} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {boardSize > 0 && (
          <>
            <View style={styles.hint}>
              <Text style={styles.hintText} numberOfLines={1} adjustsFontSizeToFit>
                {hint}
              </Text>
              {problem && (
                <Text style={[styles.hintText, { color: colors.loss }]} numberOfLines={1} adjustsFontSizeToFit>
                  {problem}
                </Text>
              )}
            </View>
            <Tray color="b" width={width} held={hand} tool={TrashIcon} toolName="Take pieces away" toolOn={hand === 'erase'} onLayout={onBlack} act={act} />
            <View style={styles.board} onLayout={placed('board')}>
              <Board
                fen={fenOf(squares, turn)}
                width={boardSize}
                orientation={flipped ? 'black' : 'white'}
                highlights={picked ? { [picked]: colors.highlight } : {}}
                canDrag={(square) => Boolean(squares[square])}
                onSquarePress={pressSquare}
                onDrop={(from, to) => from !== to && put(squares[from], to, from)}
                onDropOutside={(square) => change(without(square))}
              />
            </View>
            <Tray color="w" width={width} held={hand} tool={FlipIcon} toolName="Flip the board" onLayout={onWhite} act={act} />
            <View style={styles.chips}>
              <Chip label="White to move" on={turn === 'w'} onPress={() => setTurn('w')} />
              <Chip label="Black to move" on={turn === 'b'} onPress={() => setTurn('b')} />
            </View>
            <View style={styles.chips}>
              <Chip
                label="Start position"
                onPress={() => {
                  change(placement(START))
                  setTurn('w')
                }}
              />
              <Chip label="Empty" onPress={() => change({})} />
              <Chip label="Paste a game" onPress={() => setPasting(true)} />
            </View>
          </>
        )}
        {flying && (
          <Animated.View pointerEvents="none" style={[styles.flying, { transform: flight.getTranslateTransform() }]}>
            <View style={{ transform: [{ scale: 1.25 }] }}>
              <Piece type={flying} size={size} />
            </View>
          </Animated.View>
        )}
      </View>
      <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
        <Button height={54} style={styles.fill} label="Analyse this" disabled={Boolean(problem)} onPress={analyse} />
      </View>
      {pasting && <PasteGame onClose={() => setPasting(false)} onRead={onDone} />}
    </>
  )
}

const styles = StyleSheet.create({
  area: { flex: 1, alignItems: 'center' },
  fill: { flex: 1 },
  hint: { height: HINT, alignSelf: 'stretch', paddingHorizontal: 24, justifyContent: 'center' },
  hintText: { color: colors.muted, fontSize: 15, lineHeight: 20 },
  tray: { height: TRAY, flexDirection: 'row', alignItems: 'center', paddingHorizontal: PAD, borderRadius: round(18), backgroundColor: look.dark ? colors.darkSquare : colors.soft },
  cell: { height: 48, borderRadius: round(12), alignItems: 'center', justifyContent: 'center' },
  held: { backgroundColor: colors.highlight },
  board: { marginVertical: 8 },
  chips: { alignSelf: 'stretch', flexDirection: 'row', gap: 8, paddingHorizontal: MARGIN, marginTop: 10 },
  chip: { height: 42, paddingHorizontal: 15, borderRadius: round(21), alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
  chipText: { fontSize: 14.5, fontWeight: 500 },
  flying: { position: 'absolute', left: 0, top: 0, zIndex: 40, elevation: 10 },
  controls: { flexDirection: 'row', paddingHorizontal: MARGIN, paddingTop: 8 },
})
