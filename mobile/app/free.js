// The free board: play moves for both sides, place the pieces yourself or paste
// a game, and hear what the engine and the coach think of it.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Board from '../src/components/Board'
import { Remark, REMARK_HEIGHT, VERDICTS } from '../src/components/BoardParts'
import Button from '../src/components/Button'
import { moodFor } from '../src/components/Coach'
import { FlipIcon, NextIcon, PasteIcon, PrevIcon, RefreshIcon, SoundOffIcon, SoundOnIcon } from '../src/components/Icons'
import { Lines, LINES_BAR, LinesBar, linesHeight } from '../src/components/Lines'
import MoveRow, { ROW_HEIGHT } from '../src/components/MoveRow'
import PasteGame from '../src/components/PasteGame'
import PlacePieces from '../src/components/PlacePieces'
import Side, { SIDE_HEIGHT } from '../src/components/Side'
import { Gradient } from '../src/components/Sky'
import Text from '../src/components/Text'
import TopBar from '../src/components/TopBar'
import { moveFeedback, useSoundSetting } from '../src/feedback'
import { commentOn } from '../src/learn/comment'
import { START } from '../src/learn/lessons/setup'
import { openingOf } from '../src/learn/openings'
import { openingStory } from '../src/learn/openingStory'
import { useJudge } from '../src/learn/useJudge'
import { leadIn, takenIn } from '../src/material'
import { applyMoves, classifyMove, evalToWinPercent } from '../src/shared'
import { canMove, targetsOf, tintOf } from '../src/squares'
import { barStyle, colors } from '../src/theme'
import { useLines, useLineSetting } from '../src/useLines'

const MARGIN = 16
const BUTTON = 54
const NAME_HEIGHT = 28
// A position you skipped past is looked at when you stay on the next one.
const STAY_MS = 350

const SIDES = { w: 'White', b: 'Black' }
// `ply` of the `moves` are on the board. `game` is the one you pasted, so you
// can come back to it after trying something else.
const FRESH = { start: START, moves: [], ply: 0, game: null }
// What was on the board is still there when you come back to this page.
let last = FRESH

// The kind of each move and the coach's words about it, worked out once, as
// soon as the engine has seen the positions before and after it.
function useGrades({ moves, ply, book, before, after }) {
  const look = useJudge()
  const judged = useRef({}).current
  const grades = useRef({}).current
  const [, redraw] = useState(0)
  const move = moves[ply - 1]
  const prior = move && (before ?? judged[move.before])
  const missing = Boolean(move) && !prior
  useEffect(() => {
    if (!missing) return undefined
    let left = false
    const timer = setTimeout(async () => {
      const evaluation = await look(move.before)
      if (evaluation) judged[move.before] = evaluation
      if (!left) redraw((n) => n + 1)
    }, STAY_MS)
    return () => {
      left = true
      clearTimeout(timer)
    }
  }, [move, missing])
  if (!move) return null
  const key = `${move.before} ${move.san}`
  if (!grades[key] && prior && after) {
    const { category } = classifyMove({ move, ply, book, evalBefore: prior, evalAfter: after })
    grades[key] = { category, text: commentOn({ move, category, before: prior, after, mine: null, played: moves.slice(0, ply - 1) }) }
  }
  return grades[key] ?? null
}

function wordsFor({ move, grade, over, ply, game, custom, turn, shown }) {
  if (move && over?.winner) return { title: `${move.san} is checkmate`, body: `${SIDES[over.winner]} has won.`, mood: 'happy' }
  if (move && over) return { title: `${move.san} is stalemate`, body: `${SIDES[turn]} can’t move and isn’t in check, so it’s a draw.`, mood: 'worried' }
  if (move) return grade ? { title: `${move.san} ${VERDICTS[grade.category]}`, body: grade.text, mood: moodFor(grade.category) } : { title: move.san, body: 'Let me look at that…', mood: 'calm' }
  if (over) return { title: 'The game is over here', body: 'Place the pieces differently to go on.', mood: 'calm' }
  if (game) return { title: 'Your game is ready', body: `${Math.ceil(game.length / 2)} moves. Step through it with the arrows, or try a move of your own.`, mood: 'happy' }
  if (custom) return { title: `${SIDES[turn]} to move`, body: shown ? 'Try a move, or tap a line above to play it.' : 'Try a move, and I’ll tell you what I think.', mood: 'happy' }
  return { title: 'Try anything', body: 'Play for White and Black, or place the pieces yourself. I’ll tell you what I think of each move.', mood: 'happy' }
}

export default function FreeBoard() {
  const insets = useSafeAreaInsets()
  const [state, setState] = useState(last)
  const [flipped, setFlipped] = useState(false)
  const [selected, setSelected] = useState(null)
  const [placing, setPlacing] = useState(false)
  const [pasting, setPasting] = useState(false)
  const [area, setArea] = useState(null)
  const [soundOn, toggleSound] = useSoundSetting()
  const setting = useLineSetting('free')
  const { shown, count } = setting
  useEffect(() => {
    last = state
  }, [state])

  const { start, moves, ply, game } = state
  const move = moves[ply - 1]
  const fen = move?.after ?? start
  const turn = fen.split(' ')[1]
  const { lines, settled, over, known } = useLines(fen, count, !placing)
  const evaluation = over ?? lines[0]

  const story = useMemo(() => (start === START ? openingStory(moves) : null), [start, moves])
  // The last name it went by. Moves after the named ones don't change it.
  const opening = useMemo(() => {
    for (let at = ply; at > 0; at--) {
      const found = openingOf(moves[at - 1].after)
      if (found) return found
    }
    return null
  }, [moves, ply])
  const earlier = move && known(move.before)
  const grade = useGrades({
    moves,
    ply,
    book: Boolean(story?.[ply - 1]?.book),
    before: earlier?.settled ? earlier.lines[0] : null,
    after: over ?? (settled ? lines[0] : null),
  })
  // Where you left the game you pasted, if you did.
  const strayed = game ? moves.findIndex(({ after }, i) => after !== game[i]?.after) : -1

  const change = (part) => {
    setSelected(null)
    setState((now) => ({ ...now, ...part }))
  }
  function goTo(target) {
    const at = Math.max(0, Math.min(moves.length, target))
    if (at === ply) return
    moveFeedback(moves[at > ply ? at - 1 : ply - 1], soundOn)
    change({ ply: at })
  }
  function playMove(from, to, promotion = 'q') {
    let made
    try {
      made = applyMoves(fen, []).move({ from, to, promotion })
    } catch {
      return false
    }
    moveFeedback(made, soundOn)
    change({ moves: moves[ply]?.san === made.san ? moves : [...moves.slice(0, ply), made], ply: ply + 1 })
    return true
  }
  const playUci = (uci) => playMove(uci.slice(0, 2), uci.slice(2, 4), uci[4])
  function pressSquare(square) {
    if (selected && playMove(selected, square)) return
    setSelected(square !== selected && canMove(fen, square) ? square : null)
  }
  function open({ fen: from, moves: played }) {
    setPlacing(false)
    change({ start: from, moves: played, ply: 0, game: played.length ? played : null })
  }

  // These keep the same handlers between moves, so the lines and the row of
  // moves are only drawn again when they change.
  const act = useRef({})
  act.current = { playUci, goTo, setting }
  const onPlay = useCallback((uci) => act.current.playUci(uci), [])
  const onPick = useCallback((at) => act.current.goTo(at), [])
  const onToggle = useCallback(() => act.current.setting.toggle(), [])
  const onCount = useCallback((choice) => act.current.setting.choose(choice), [])
  const stopPlacing = useCallback(() => setPlacing(false), [])
  const flip = useCallback(() => setFlipped((f) => !f), [])
  const sans = useMemo(() => moves.map(({ san }) => san), [moves])
  const menu = useMemo(
    () => [
      { label: 'Flip the board', icon: FlipIcon, onPress: flip },
      { label: 'Paste a game', icon: PasteIcon, onPress: () => setPasting(true) },
      { label: 'Start over', icon: RefreshIcon, onPress: () => change(FRESH) },
      { label: soundOn ? 'Turn sound off' : 'Turn sound on', icon: soundOn ? SoundOnIcon : SoundOffIcon, onPress: toggleSound },
    ],
    [soundOn]
  )

  const highlights = {}
  if (move) for (const square of [move.from, move.to]) highlights[square] = grade ? tintOf(grade.category) : colors.highlight
  if (selected) highlights[selected] = colors.highlight
  const best = shown && settled ? lines[0]?.bestMove : null
  // While a new position is being searched, the bar stays where it was.
  const chance = useRef(50)
  if (evaluation) chance.current = evalToWinPercent(evaluation)
  const words = wordsFor({ move, grade, over, ply, game, custom: start !== START, turn, shown })
  const [, startTurn, , , , startNumber] = start.split(' ')
  const first = (startNumber - 1) * 2 + (startTurn === 'b' ? 1 : 0)

  const taken = useMemo(() => takenIn(moves.slice(0, ply)), [moves, ply])
  const lead = useMemo(() => leadIn(fen), [fen])

  const width = area ? area.width - MARGIN * 2 : 0
  const boardSize = area ? Math.min(width, area.height - LINES_BAR - linesHeight(count) - SIDE_HEIGHT * 2 - REMARK_HEIGHT - NAME_HEIGHT - ROW_HEIGHT) : 0

  const side = (color) => <Side name={SIDES[color]} color={color} taken={taken[color]} lead={color === 'w' ? lead : -lead} width={boardSize} />

  return (
    <View style={styles.screen}>
      <StatusBar style={barStyle()} />
      <View style={styles.mist}>
        <Gradient id="freeMist" stops={[colors.mist, colors.bg]} />
      </View>
      {placing ? (
        <PlacePieces fen={fen} flipped={flipped} onFlip={flip} onDone={open} onClose={stopPlacing} />
      ) : (
        <>
          <TopBar title="Free board" items={menu} />
          <View style={styles.area} onLayout={(e) => setArea(e.nativeEvent.layout)}>
            {boardSize > 0 && (
              <>
                <LinesBar
                  evaluation={evaluation}
                  chance={flipped ? 100 - chance.current : chance.current}
                  width={width}
                  shown={shown}
                  count={count}
                  onToggle={onToggle}
                  onCount={onCount}
                />
                {shown || over ? (
                  <Lines fen={fen} lines={lines} over={over} count={count} width={width} onPlay={onPlay} />
                ) : (
                  <View style={{ width, height: linesHeight(count) }}>
                    <Text style={styles.hidden}>The best moves are hidden, so you can think for yourself first. Tap the eye to see them.</Text>
                  </View>
                )}
                {side(flipped ? 'w' : 'b')}
                <Board
                  fen={fen}
                  width={boardSize}
                  orientation={flipped ? 'black' : 'white'}
                  highlights={highlights}
                  landing={move?.to}
                  targets={selected ? targetsOf(fen, selected) : []}
                  arrow={best ? { from: best.slice(0, 2), to: best.slice(2, 4) } : null}
                  badge={grade ? { square: move.to, category: grade.category } : null}
                  effect={over?.winner && move ? 'mate' : null}
                  mated={over?.winner ? turn : null}
                  canDrag={(square) => canMove(fen, square)}
                  onSquarePress={pressSquare}
                  onDrop={playMove}
                />
                {side(flipped ? 'b' : 'w')}
                <Remark {...words} beat={`${ply} ${words.title}`} />
                <View style={[styles.name, { width }]}>
                  <Text style={styles.nameText} numberOfLines={1}>
                    {opening?.name ?? (move && !over ? `${SIDES[turn]} to move` : ' ')}
                  </Text>
                </View>
                <MoveRow sans={sans} ply={ply} first={first} width={area.width} onPick={onPick} />
              </>
            )}
          </View>
          <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
            <Button look="soft" height={BUTTON} icon={PrevIcon} disabled={ply === 0} onPress={() => goTo(ply - 1)} onLongPress={() => goTo(0)} accessibilityLabel="Previous move" />
            <Button
              look="soft"
              height={BUTTON}
              textSize={15}
              style={styles.place}
              label={strayed < 0 ? 'Place pieces' : 'Back to game'}
              onPress={() => (strayed < 0 ? setPlacing(true) : change({ moves: game, ply: strayed }))}
            />
            <Button height={BUTTON} textSize={15} style={styles.best} label="Play best move" disabled={!lines.length} onPress={() => playUci(lines[0].bestMove)} />
            <Button look="soft" height={BUTTON} icon={NextIcon} disabled={ply === moves.length} onPress={() => goTo(ply + 1)} onLongPress={() => goTo(moves.length)} accessibilityLabel="Next move" />
          </View>
          {pasting && <PasteGame onClose={() => setPasting(false)} onRead={open} />}
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  mist: { position: 'absolute', left: 0, right: 0, top: 0, height: 340 },
  area: { flex: 1, alignItems: 'center' },
  hidden: { color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: 8, paddingRight: 40 },
  name: { height: NAME_HEIGHT, justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: colors.hair },
  nameText: { fontSize: 14.5, lineHeight: 20, fontWeight: 500 },
  controls: { flexDirection: 'row', gap: 10, paddingHorizontal: MARGIN, paddingTop: 8 },
  place: { flex: 1, paddingHorizontal: 6 },
  best: { flex: 1.25, paddingHorizontal: 6 },
})
