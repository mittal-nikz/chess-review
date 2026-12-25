// Stepping through the game on the board, and trying other moves.
import { useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Redirect, Stack, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Board from '../src/components/Board'
import Press from '../src/components/Press'
import { CoachCard, EvalBar, MoveStrip, NavBar, PlayerStrip } from '../src/components/BoardParts'
import { FlipIcon, SoundOffIcon, SoundOnIcon } from '../src/components/Icons'
import { createEngine } from '../src/engine'
import { moveFeedback, useSoundSetting } from '../src/feedback'
import { applyMoves, CLASSIFICATION_INFO, explainMove, fenAtPly, sanForUci, sideFor } from '../src/shared'
import { useReview, useUser } from '../src/state'
import { colors } from '../src/theme'

const MOVETIME_MS = 800
// The height of everything in the board area except the board itself.
const AROUND_BOARD = 40 + 40 + 18

const withAlpha = (hex, alpha) =>
  `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${alpha})`

export default function BoardScreen() {
  const { game } = useReview()
  if (!game) return <Redirect href="/" />
  return <Review key={game.url} />
}

// The engine's opinion of positions that aren't part of the game.
function useLiveEval(fen) {
  const engine = useRef(null)
  const [live, setLive] = useState(null)

  useEffect(() => () => engine.current?.terminate(), [])

  useEffect(() => {
    if (!fen) {
      setLive(null)
      return undefined
    }
    let cancelled = false
    // Drop a broken engine; the next move starts a new one.
    const drop = () => {
      engine.current?.terminate()
      engine.current = null
    }
    try {
      engine.current ??= createEngine()
    } catch {
      return undefined
    }
    engine.current
      .evaluate(fen, { movetime: MOVETIME_MS })
      .then((evaluation) => !cancelled && setLive({ fen, evaluation }), drop)
    return () => {
      cancelled = true
    }
  }, [fen])

  return fen ? live : null
}

function Review() {
  const params = useLocalSearchParams()
  const insets = useSafeAreaInsets()
  const { username } = useUser()
  const { game, moves, evals, classifications, accuracy, profiles } = useReview()
  const total = moves.length
  const clamp = (n) => Math.max(0, Math.min(total, n))

  const [ply, setPly] = useState(() => clamp(Number(params.ply) || 0))
  const [flipped, setFlipped] = useState(false)
  const [selected, setSelected] = useState(null)
  const [showBetter, setShowBetter] = useState(false)
  const [explorePath, setExplorePath] = useState([])
  const [area, setArea] = useState(null)
  const [soundOn, toggleSound] = useSoundSetting()

  const exploring = explorePath.length > 0
  const mainFen = fenAtPly(moves, ply)
  const exploreFen = useMemo(
    () => (explorePath.length ? applyMoves(mainFen, explorePath).fen() : null),
    [mainFen, explorePath]
  )
  const showingBetter = showBetter && !exploring && ply > 0
  const displayFen = exploreFen ?? (showingBetter ? moves[ply - 1].before : mainFen)
  const live = useLiveEval(exploreFen)

  function resetExplore() {
    setExplorePath([])
    setSelected(null)
    setShowBetter(false)
  }

  function goToPly(target) {
    const next = clamp(target)
    // Sound the move being made, or the one being taken back.
    if (next !== ply) moveFeedback(next === ply - 1 ? moves[ply - 1] : moves[next - 1], soundOn)
    resetExplore()
    setPly(next)
  }

  // Both ways of trying a move: dragging a piece, or tapping it then a square.
  function playMove(from, to) {
    let move
    try {
      move = applyMoves(displayFen, []).move({ from, to, promotion: 'q' })
    } catch {
      return false
    }
    moveFeedback(move, soundOn)
    if (showingBetter) setPly(ply - 1)
    setShowBetter(false)
    setExplorePath((path) => [...path, { from, to, promotion: 'q' }])
    setSelected(null)
    return true
  }

  const movable = (square) => {
    const chess = applyMoves(displayFen, [])
    return chess.get(square)?.color === chess.turn()
  }

  function pressSquare(square) {
    if (selected && playMove(selected, square)) return
    setSelected(square !== selected && movable(square) ? square : null)
  }

  const lastMainMove = ply > 0 ? moves[ply - 1] : null
  const lastMove = exploring ? explorePath.at(-1) : showingBetter ? null : lastMainMove
  const lastClass = !exploring && ply > 0 ? classifications[ply - 1] : null
  const evaluation = exploring ? live?.evaluation : evals[showingBetter ? ply - 1 : ply]
  // While a new position is being searched, the bar holds but the arrow goes.
  const best = !exploring || live?.fen === exploreFen ? evaluation?.bestMove : null
  const betterMove =
    ply > 0 && evals[ply - 1] ? sanForUci(moves[ply - 1].before, evals[ply - 1].bestMove) : null

  const highlights = {}
  if (lastMove) {
    const color = lastClass
      ? withAlpha(CLASSIFICATION_INFO[lastClass.category].color, 0.55)
      : colors.highlight
    highlights[lastMove.from] = color
    highlights[lastMove.to] = color
  }
  let targets = []
  if (selected) {
    highlights[selected] = colors.highlight
    targets = applyMoves(displayFen, [])
      .moves({ square: selected, verbose: true })
      .map((m) => ({ square: m.to, capture: Boolean(m.captured) }))
      // Promotions list each target four times.
      .filter((t, i, all) => all.findIndex((other) => other.square === t.square) === i)
  }

  const commentary =
    !exploring && lastMainMove && lastClass
      ? explainMove({
          move: lastMainMove,
          classification: lastClass,
          betterSan: betterMove === lastMainMove.san ? null : betterMove,
        })
      : null

  const orientation = (sideFor(game, username) === 'black') !== flipped ? 'black' : 'white'
  const top = orientation === 'white' ? 'black' : 'white'
  const player = (side) => (
    <PlayerStrip player={game[side]} avatar={profiles[side]?.avatar} accuracy={accuracy[side]} />
  )
  const boardSize = area ? Math.floor(Math.min(area.width, area.height - AROUND_BOARD) / 8) * 8 : 0

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Press style={styles.headerButton} onPress={toggleSound} accessibilityLabel={soundOn ? 'Turn sound off' : 'Turn sound on'}>
                {soundOn ? <SoundOnIcon size={22} /> : <SoundOffIcon size={22} />}
              </Press>
              <Press style={styles.headerButton} onPress={() => setFlipped((f) => !f)} accessibilityLabel="Flip board">
                <FlipIcon size={22} />
              </Press>
            </View>
          ),
        }}
      />

      <CoachCard
        exploring={exploring}
        move={lastMainMove}
        category={lastClass?.category}
        text={commentary}
        betterMove={betterMove}
        showingBetter={showingBetter}
        opening={game.opening}
        onBackToGame={resetExplore}
        onShowBetter={(show) => {
          setSelected(null)
          setShowBetter(show)
        }}
      />

      <View style={styles.area} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {boardSize > 0 && (
          <>
            {player(top)}
            <EvalBar evaluation={evaluation} />
            <View style={styles.boardRow}>
              <Board
                fen={displayFen}
                width={boardSize}
                orientation={orientation}
                highlights={highlights}
                targets={targets}
                arrow={best && best !== '(none)' ? { from: best.slice(0, 2), to: best.slice(2, 4) } : null}
                badge={lastClass && !showingBetter ? { square: lastMainMove.to, category: lastClass.category } : null}
                canDrag={movable}
                onSquarePress={pressSquare}
                onDrop={playMove}
              />
            </View>
            {player(orientation)}
          </>
        )}
      </View>

      <MoveStrip moves={moves} ply={exploring ? -1 : ply} classifications={classifications} onSelectPly={goToPly} />
      <NavBar ply={ply} total={total} exploring={exploring} onSelectPly={goToPly} bottom={insets.bottom} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  area: { flex: 1, justifyContent: 'center' },
  boardRow: { alignItems: 'center' },
  headerButtons: { flexDirection: 'row' },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
})
