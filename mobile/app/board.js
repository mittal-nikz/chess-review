// Stepping through the game on the board, and trying other moves.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Board, { LANDS_AT } from '../src/components/Board'
import {
  IMPERFECT,
  NOTATION_HEIGHT,
  Notation,
  REMARK_HEIGHT,
  SLIDER_HEIGHT,
  Slider,
  Verdict,
} from '../src/components/BoardParts'
import Button from '../src/components/Button'
import { EyeIcon, EyeOffIcon, FlipIcon, NextIcon, PrevIcon, SoundOffIcon, SoundOnIcon } from '../src/components/Icons'
import { Lines, LINES_BAR, LinesBar, linesHeight } from '../src/components/Lines'
import Side, { SIDE_HEIGHT } from '../src/components/Side'
import { Gradient } from '../src/components/Sky'
import TopBar from '../src/components/TopBar'
import { moveFeedback, slideFeedback, useSoundSetting } from '../src/feedback'
import { commentOn, joined } from '../src/learn/comment'
import { openingOf } from '../src/learn/openings'
import { introduce, openingStory } from '../src/learn/openingStory'
import { useJudge } from '../src/learn/useJudge'
import { leadIn, takenIn } from '../src/material'
import {
  applyMoves,
  chancesFor,
  classifyMove,
  evalToWinPercent,
  fenAtPly,
  sanForUci,
  sideFor,
} from '../src/shared'
import { useReview, useUser } from '../src/state'
import { canMove, targetsOf, tintOf } from '../src/squares'
import { barStyle, colors } from '../src/theme'
import { useLines, useLineSetting } from '../src/useLines'

const MARGIN = 16
const BUTTON = 54
const GAP = 14
// Room kept for the words above the board, and for the graph below it. When the
// engine's lines are shown, they take the place of the words, and the words the
// place of the graph.
const WORDS_HEIGHT = 140
const GRAPH_HEIGHT = GAP + SLIDER_HEIGHT
// The moves worth stopping at.
const MOMENTS = new Set(['brilliant', 'mistake', 'miss', 'blunder'])
// Your own slips of this size are for you to solve before the answer is shown.
const TO_SOLVE = new Set(['mistake', 'miss', 'blunder'])
// When jumping to a move, how long the position before it is shown first.
const LEAD_MS = 420

// How long a comment with two sentences may be, to fit above the board.
const ROOM = 165
const ROOM_WITH_LINK = 125

export default function BoardScreen() {
  const { game } = useReview()
  if (!game) return <Redirect href="/" />
  return <Review key={game.url} />
}

// The engine's opinions of a line you're trying, worked out one position at a
// time and remembered, so taking a move back costs nothing.
function useLineEvals(line) {
  const look = useJudge()
  const known = useRef({}).current
  const [turn, redraw] = useState(0)
  const misses = useRef(0)
  const wanted = line.find((move) => !known[move.after])?.after
  useEffect(() => {
    if (!wanted) return undefined
    let left = false
    look(wanted).then((evaluation) => {
      if (evaluation) known[wanted] = evaluation
      // No answer: ask again, but not for ever.
      misses.current = evaluation ? 0 : misses.current + 1
      if (!left && misses.current < 4) redraw((n) => n + 1)
    })
    return () => {
      left = true
    }
  }, [wanted, line.length, turn])
  return known
}

function Review() {
  const params = useLocalSearchParams()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { username } = useUser()
  const { game, moves, evals, classifications, profiles } = useReview()
  const total = moves.length
  const clamp = (n) => Math.max(0, Math.min(total, n))

  const [ply, setPly] = useState(() => clamp(Number(params.ply) || 0))
  // True while the position before the move is on the board, so that arriving
  // at a move from elsewhere still plays it.
  const [leading, setLeading] = useState(ply > 0)
  // Sliding along the graph moves too fast for the special effects.
  const [sliding, setSliding] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [selected, setSelected] = useState(null)
  const [showBetter, setShowBetter] = useState(false)
  const [explorePath, setExplorePath] = useState([])
  const [area, setArea] = useState(null)
  const [soundOn, toggleSound] = useSoundSetting()

  const mainFen = fenAtPly(moves, ply)
  // The moves you've tried, played on from the game.
  const line = useMemo(() => {
    const chess = applyMoves(mainFen, [])
    return explorePath.map((step) => chess.move(step))
  }, [mainFen, explorePath])
  const exploring = line.length > 0
  const tried = line.at(-1)
  const showingBetter = showBetter && !exploring && ply > 0
  const displayFen = tried?.after ?? (showingBetter || leading ? moves[ply - 1].before : mainFen)
  // The side that is checkmated in the position shown, if any.
  const mated = useMemo(() => {
    const chess = applyMoves(displayFen, [])
    return chess.isCheckmate() ? chess.turn() : null
  }, [displayFen])
  const lineEvals = useLineEvals(line)
  const setting = useLineSetting('review')
  const { shown: linesShown, count } = setting
  const { lines, settled, over } = useLines(displayFen, count, linesShown && !leading && !sliding)

  function resetExplore() {
    setExplorePath([])
    setSelected(null)
    setShowBetter(false)
    setLeading(false)
  }

  const effectAt = (at) => {
    if (moves[at - 1]?.san.endsWith('#')) return 'mate'
    return classifications[at - 1]?.category === 'brilliant' ? 'brilliant' : null
  }
  const sound = (at) => {
    const effect = effectAt(at)
    moveFeedback(moves[at - 1], soundOn, effect, LANDS_AT[effect])
  }

  function goToPly(target) {
    const next = clamp(target)
    // Sound the move being made, or the one being taken back.
    if (next === ply + 1) sound(next)
    else if (next !== ply) moveFeedback(next === ply - 1 ? moves[ply - 1] : moves[next - 1], soundOn)
    resetExplore()
    setSliding(false)
    setPly(next)
  }

  // Steps back through the moves you tried, or forward along the arrow.
  function backTo(count) {
    moveFeedback(line[count], soundOn)
    setSelected(null)
    setExplorePath((path) => path.slice(0, count))
  }
  const stepBack = () => (exploring ? backTo(line.length - 1) : goToPly(ply - 1))
  const stepOn = () => {
    if (!exploring) goToPly(ply + 1)
    else if (pointed && pointed !== '(none)') playUci(pointed)
  }

  function slideTo(target) {
    slideFeedback()
    resetExplore()
    setSliding(true)
    setPly(clamp(target))
  }

  // Goes to the position before a move, then plays it.
  function playPly(target) {
    if (target === ply + 1) return goToPly(target)
    resetExplore()
    setSliding(false)
    setPly(target)
    setLeading(true)
  }
  useEffect(() => {
    if (!leading) return undefined
    const timer = setTimeout(() => {
      setLeading(false)
      sound(ply)
    }, LEAD_MS)
    return () => clearTimeout(timer)
  }, [leading, ply])

  // Both ways of trying a move: dragging a piece, or tapping it then a square.
  function playMove(from, to, promotion = 'q') {
    let move
    try {
      move = applyMoves(displayFen, []).move({ from, to, promotion })
    } catch {
      return false
    }
    moveFeedback(move, soundOn)
    if (showingBetter) setPly(ply - 1)
    setShowBetter(false)
    setExplorePath((path) => [...path, { from, to, promotion }])
    setSelected(null)
    return true
  }

  const playUci = (uci) => playMove(uci.slice(0, 2), uci.slice(2, 4), uci[4])

  const movable = (square) => !leading && canMove(displayFen, square)

  function pressSquare(square) {
    if (leading) return
    if (selected && playMove(selected, square)) return
    setSelected(square !== selected && movable(square) ? square : null)
  }

  const lastMainMove = ply > 0 ? moves[ply - 1] : null
  const lastMove = exploring ? tried : showingBetter || leading ? null : lastMainMove
  // A move you try is graded like one from the game, as soon as the engine has
  // seen the positions on both sides of it.
  const triedBefore = exploring && (line.length > 1 ? lineEvals[tried.before] : evals[ply])
  const triedAfter = exploring && lineEvals[tried.after]
  const triedClass = useMemo(
    () => (triedBefore && triedAfter ? classifyMove({ move: tried, book: false, evalBefore: triedBefore, evalAfter: triedAfter }) : null),
    [tried, triedBefore, triedAfter]
  )
  const lastClass = exploring ? triedClass : ply > 0 ? classifications[ply - 1] : null
  // While a new position is being searched, the bar holds but the arrow goes.
  const first = linesShown ? (over ?? lines[0]) : null
  const evaluation = first ?? (exploring ? triedAfter : evals[showingBetter || leading ? ply - 1 : ply])
  // With the lines on, the arrow shows the first of them.
  const lead = linesShown && !showingBetter && !leading ? (settled ? lines[0]?.bestMove : null) : undefined
  const best = leading ? null : (exploring ? triedAfter : evals[showingBetter ? ply - 1 : ply])?.bestMove
  // After a slip, point at the move that was better rather than the reply to it.
  const instead =
    !exploring && !leading && !showingBetter && IMPERFECT.has(lastClass?.category) ? evals[ply - 1]?.bestMove : null
  const mySide = sideFor(game, username)
  const isMine = (move) => !mySide || move.color === mySide[0]
  const slip = Boolean(
    mySide && !exploring && lastMainMove && isMine(lastMainMove) && TO_SOLVE.has(lastClass?.category) && evals[ply - 1]?.bestMove
  )
  const unsolved = slip && !showingBetter && !leading
  const pointed = lead !== undefined ? lead : unsolved ? null : (instead ?? best)
  const betterMove =
    ply > 0 && evals[ply - 1] ? sanForUci(moves[ply - 1].before, evals[ply - 1].bestMove) : null

  const highlights = {}
  if (lastMove) {
    const color = lastClass ? tintOf(lastClass.category) : colors.highlight
    highlights[lastMove.from] = color
    highlights[lastMove.to] = color
  }
  let targets = []
  if (selected) {
    highlights[selected] = colors.highlight
    targets = targetsOf(displayFen, selected)
  }

  const moments = useMemo(
    () => classifications.flatMap((c, i) => (c && MOMENTS.has(c.category) ? [i + 1] : [])),
    [classifications]
  )
  // Working out a comment takes a moment, so they're kept, and the likely next
  // ones are made ready while nothing is moving.
  const comments = useRef({}).current
  const [, showComment] = useState(0)
  const story = openingStory(moves)
  const commentAt = (at) => {
    const move = moves[at - 1]
    const category = classifications[at - 1]?.category
    if (!category || category === 'book' || !evals[at - 1] || !evals[at]) return null
    const { news, text } = story[at - 1]
    return (comments[`${at} ${category}`] ??= joined(
      commentOn({
        move,
        category,
        before: evals[at - 1],
        after: evals[at],
        mine: isMine(move),
        secret: Boolean(mySide) && isMine(move) && TO_SOLVE.has(category),
        played: moves.slice(0, at - 1),
      }),
      news && text,
      IMPERFECT.has(category) ? ROOM_WITH_LINK : ROOM
    ))
  }
  useEffect(() => {
    if (exploring) return undefined
    const timer = setTimeout(() => {
      if (sliding && !comments[`${ply} ${classifications[ply - 1]?.category}`] && commentAt(ply)) showComment((n) => n + 1)
      for (const at of [ply + 1, moments.find((moment) => moment > ply)]) if (at <= total) commentAt(at)
    }, 420)
    return () => clearTimeout(timer)
  }, [ply, exploring, classifications])
  const triedComment = useMemo(
    () => {
      if (!triedClass) return null
      const opening = openingOf(tried.after)
      const comment = commentOn({
        move: tried,
        category: triedClass.category,
        before: triedBefore,
        after: triedAfter,
        mine: isMine(tried),
        played: [...moves.slice(0, ply), ...line.slice(0, -1)],
      })
      return joined(comment, opening && introduce(opening, openingOf(tried.before)), ROOM)
    },
    [triedClass]
  )
  const commentary = exploring
    ? triedComment
    : lastClass?.category === 'book'
      ? story[ply - 1].text
      : sliding
        ? (comments[`${ply} ${lastClass?.category}`] ?? null)
        : commentAt(ply)

  const orientation = (mySide === 'black') !== flipped ? 'black' : 'white'
  // How the final checkmate went for the person reviewing.
  const ending = !lastMainMove?.san.endsWith('#') ? null : !mySide || lastMainMove.color === mySide[0] ? 'won' : 'lost'
  const pov = mySide ?? 'white'
  const values = useMemo(() => chancesFor(evals, pov), [evals, pov])
  // While a new position is being searched, the bar stays where it was.
  const chance = useRef(50)
  if (evaluation) {
    const white = evalToWinPercent(evaluation)
    chance.current = pov === 'white' ? white : 100 - white
  }
  const width = area ? area.width - MARGIN * 2 : 0
  const above = LINES_BAR + (linesShown ? linesHeight(count) : WORDS_HEIGHT) + SIDE_HEIGHT
  const below = SIDE_HEIGHT + NOTATION_HEIGHT + (linesShown ? REMARK_HEIGHT : GRAPH_HEIGHT)
  const boardSize = area ? Math.min(width, area.height - above - below) : 0

  const atEnd = ply === total && !exploring
  const shownMoves = useMemo(() => (exploring ? [...moves.slice(0, ply), ...line] : moves), [moves, line, ply])
  const effect = exploring ? (mated ? 'mate' : null) : showingBetter || leading || sliding ? null : effectAt(ply)
  // What each player has taken so far, in the position shown.
  const taken = useMemo(
    () => takenIn(exploring ? shownMoves : moves.slice(0, showingBetter || leading ? ply - 1 : ply)),
    [shownMoves, exploring, showingBetter, leading, ply]
  )
  const ahead = useMemo(() => leadIn(displayFen), [displayFen])
  const side = (color) => (
    <Side
      name={(color === 'white' ? game.white : game.black).username}
      color={color[0]}
      taken={taken[color[0]]}
      lead={color === 'white' ? ahead : -ahead}
      width={boardSize}
      lands={LANDS_AT[effect]}
    />
  )
  // These keep the same handlers between moves, so stepping through the game
  // doesn't redraw them.
  const act = useRef({})
  act.current = {
    goToPly: (target) => (exploring && target > ply ? backTo(target - ply) : goToPly(target)),
    slideTo,
    resetExplore,
    playUci,
    setting,
    showBetter: (show) => {
      setSelected(null)
      setShowBetter(show)
    },
  }
  const onSelectPly = useCallback((target) => act.current.goToPly(target), [])
  const onScrub = useCallback((target) => act.current.slideTo(target), [])
  const onShowBetter = useCallback((show) => act.current.showBetter(show), [])
  const onPlay = useCallback((uci) => act.current.playUci(uci), [])
  const onToggle = useCallback(() => act.current.setting.toggle(), [])
  const onCount = useCallback((choice) => act.current.setting.choose(choice), [])
  const onTryAgain = useCallback((at) => router.push({ pathname: '/practice', params: { ply: String(at) } }), [])
  const menu = useMemo(
    () => [
      { label: linesShown ? 'Hide the best moves' : 'Show the best moves', icon: linesShown ? EyeOffIcon : EyeIcon, onPress: onToggle },
      { label: 'Flip the board', icon: FlipIcon, onPress: () => setFlipped((f) => !f) },
      { label: soundOn ? 'Turn sound off' : 'Turn sound on', icon: soundOn ? SoundOnIcon : SoundOffIcon, onPress: toggleSound },
    ],
    [soundOn, linesShown]
  )
  const verdict = (
    <Verdict
      small={linesShown}
      exploring={exploring}
      move={exploring ? tried : lastMainMove}
      ply={ply + line.length}
      moments={moments.length}
      category={lastClass?.category}
      text={commentary}
      ending={ending}
      toSolve={slip}
      onTryAgain={onTryAgain}
      betterMove={betterMove}
      showingBetter={showingBetter}
      onShowBetter={onShowBetter}
    />
  )

  return (
    <View style={styles.screen}>
      <StatusBar style={barStyle()} />
      <View style={styles.mist}>
        <Gradient id="mist" stops={[colors.mist, colors.bg]} />
      </View>
      <TopBar title={exploring ? 'Your own line' : ply ? `Move ${Math.ceil(ply / 2)} of ${Math.ceil(total / 2)}` : `${Math.ceil(total / 2)} moves`} items={menu} />
      <View style={styles.area} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {boardSize > 0 && (
          <>
            {!linesShown && verdict}
            <View style={linesShown && styles.lines}>
              <LinesBar evaluation={evaluation} chance={chance.current} width={width} shown={linesShown} count={count} onToggle={onToggle} onCount={onCount} />
              {linesShown && <Lines fen={displayFen} lines={lines} over={over} count={count} width={width} onPlay={onPlay} />}
            </View>
            {side(orientation === 'white' ? 'black' : 'white')}
            <Board
              fen={displayFen}
              width={boardSize}
              orientation={orientation}
              highlights={highlights}
              landing={lastMove?.to}
              targets={targets}
              arrow={pointed && pointed !== '(none)' ? { from: pointed.slice(0, 2), to: pointed.slice(2, 4) } : null}
              effect={effect}
              mated={mated}
              badge={lastClass && lastMove ? { square: lastMove.to, category: lastClass.category } : null}
              canDrag={movable}
              onSquarePress={pressSquare}
              onDrop={playMove}
            />
            {side(orientation)}
            {linesShown && verdict}
            <View style={[{ width }, !linesShown && styles.below]}>
              {!linesShown && <Slider values={values} ply={ply} classifications={classifications} width={width} onScrub={onScrub} />}
              <Notation moves={shownMoves} ply={ply + line.length} category={lastClass?.category} onSelectPly={onSelectPly} />
            </View>
          </>
        )}
      </View>
      <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
        <Button
          look="soft"
          height={BUTTON}
          icon={PrevIcon}
          disabled={ply === 0 && !exploring}
          onPress={stepBack}
          onLongPress={() => goToPly(0)}
          accessibilityLabel={exploring ? 'Take it back' : 'Previous move'}
        />
        <Button
          height={BUTTON}
          style={styles.next}
          label={exploring ? 'Back to the game' : atEnd ? 'Back to the report' : 'Next moment'}
          onPress={() => (exploring ? resetExplore() : atEnd ? router.back() : playPly(moments.find((moment) => moment > ply) ?? total))}
        />
        <Button
          look="soft"
          height={BUTTON}
          icon={NextIcon}
          disabled={atEnd || (exploring && !pointed)}
          onPress={stepOn}
          onLongPress={() => goToPly(total)}
          accessibilityLabel={exploring ? 'Play the arrow’s move' : 'Next move'}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  mist: { position: 'absolute', left: 0, right: 0, top: 0, height: 340 },
  area: { flex: 1, alignItems: 'center', justifyContent: 'space-between' },
  // The board stays where it is when they come and go.
  lines: { flex: 1, justifyContent: 'flex-end' },
  below: { marginTop: GAP },
  controls: { flexDirection: 'row', gap: 12, paddingHorizontal: MARGIN, paddingTop: 8 },
  next: { flex: 1 },
})
