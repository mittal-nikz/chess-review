// One position to solve, used by the puzzles, by practice and by the review.
//   do      find the right moves: `line` is what gets played, theirs and yours
//           in turn, and `me` is your side when they go first
//   avoid   any sound move will do, but not `tempting`
import { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native'
import Board, { LANDS_AT } from './Board'
import Button from './Button'
import Says from './Says'
import { moveFeedback } from '../feedback'
import { boardAt, play } from '../learn/motifs'
import { chanceFor } from '../shared'
import { whyBad } from '../learn/why'
import { colors } from '../theme'

const MARGIN = 16
// A move this close to the best one counts as good.
const FINE = 5
const SAFE = 8
// Room kept for the words above the board, and the button below it.
const WORDS = 175
const FOOTER = 56 + 18
const BAD = 'rgba(201, 71, 58, 0.5)'

const uciOf = (move) => move.from + move.to + (move.promotion ?? '')

// `look` is the engine's opinion of a position. `onDone` hears once whether it
// was solved without slips or hints.
export default function Puzzle({ step, caption, look, soundOn, onDone, onNext, nextLabel = 'Next', extra }) {
  const { width: screen } = useWindowDimensions()
  const [height, setHeight] = useState(0)
  const me = step.me ?? step.fen.split(' ')[1]
  const theyStart = me !== step.fen.split(' ')[1]
  const [shown, setShown] = useState({ fen: step.fen, move: null, grade: null })
  const [phase, setPhase] = useState(theyStart ? 'theirs' : 'yours')
  const [words, setWords] = useState({ text: step.say, mood: 'calm' })
  const [help, setHelp] = useState(null)
  const [selected, setSelected] = useState(null)
  // Where the puzzle really stands; the board may be showing a wrong try.
  const state = useRef({ fen: step.fen, n: 0, slips: 0, helped: false, opinions: {}, over: false }).current

  const timers = useRef([])
  const later = (ms, act) => timers.current.push(setTimeout(act, ms))
  useEffect(
    () => () => {
      state.over = true
      timers.current.forEach(clearTimeout)
    },
    []
  )
  // Ask about the first position straight away, so the first check is quick.
  const opinion = (fen) => (state.opinions[fen] ??= fen === step.fen && step.before ? Promise.resolve(step.before) : look(fen))
  useEffect(() => {
    if (theyStart) later(650, open)
    else opinion(step.fen)
  }, [])

  const show = (made, grade = null) => {
    setShown({ fen: made.chess.fen(), move: made.move, grade })
    moveFeedback(made.move, soundOn, made.chess.isCheckmate() ? 'mate' : null, LANDS_AT.mate)
  }
  const say = (text, mood = 'calm') => setWords({ text, mood })

  const finish = (text) => {
    setPhase('done')
    say(text, 'happy')
    onDone?.({ clean: state.slips === 0 && !state.helped })
  }

  // Their first move, when they're the ones to start.
  const open = () => {
    const made = play(state.fen, step.line[0])
    show(made)
    state.fen = made.chess.fen()
    state.n = 1
    opinion(state.fen)
    later(300, () => setPhase('yours'))
  }

  // The rest of the line, theirs and then yours again.
  const carryOn = (made) => {
    state.fen = made.chess.fen()
    state.n += 1
    const reply = step.line[state.n]
    if (!reply || made.chess.isGameOver()) return finish(step.after)
    setPhase('theirs')
    later(750, () => {
      const answer = play(state.fen, reply)
      show(answer)
      state.fen = answer.chess.fen()
      state.n += 1
      if (!step.line[state.n]) return later(500, () => finish(step.after))
      say('Good. And now?', 'happy')
      opinion(state.fen)
      later(320, () => setPhase('yours'))
    })
  }

  // Plays their answer on the board, so the reason can be seen.
  const punish = (made, before, after) => {
    state.slips += 1
    const reply = after?.bestMove && after.bestMove !== '(none)' ? play(made.chess.fen(), after.bestMove) : null
    const why = whyBad({ fen: state.fen, uci: uciOf(made.move), reply: after?.bestMove, before, after })
    setShown((now) => ({ ...now, grade: 'mistake' }))
    say(why?.text ?? (step.kind === 'do' ? 'That lets the chance go. Look again.' : 'Not quite. They get an easier game after this.'), 'worried')
    if (reply && why) later(650, () => show(reply, 'answer'))
    later(reply && why ? 1100 : 200, () => setPhase('wrong'))
  }

  async function judge(made) {
    if (step.kind === 'do' && (made.move.san === step.line[state.n] || made.chess.isCheckmate())) {
      setShown((now) => ({ ...now, grade: 'best' }))
      return carryOn(made)
    }
    setPhase('checking')
    const [before, after] = await Promise.all([opinion(state.fen), look(made.chess.fen())])
    if (state.over) return undefined
    const loss = before && after ? chanceFor(before, me) - chanceFor(after, me) : 100
    if (step.kind === 'avoid') {
      if (made.move.san === step.tempting || loss >= SAFE) return punish(made, before, after)
      setShown((now) => ({ ...now, grade: uciOf(made.move) === before.bestMove ? 'best' : 'good' }))
      return finish(step.after)
    }
    if (loss >= FINE) return punish(made, before, after)
    say('That’s good too, but there’s something even better here.')
    setShown((now) => ({ ...now, grade: 'good' }))
    return setPhase('wrong')
  }

  const retry = () => {
    setShown({ fen: state.fen, move: null, grade: null })
    setHelp(null)
    say(step.say)
    setPhase('yours')
  }

  function tryMove(from, to) {
    if (phase !== 'yours') return false
    const made = play(state.fen, from + to)
    if (!made) return false
    setSelected(null)
    setHelp(null)
    show(made)
    judge(made)
    return true
  }
  const movable = (square) => phase === 'yours' && boardAt(state.fen).get(square)?.color === me
  const press = (square) => {
    if (phase === 'wrong') return retry()
    if (selected && tryMove(selected, square)) return undefined
    return setSelected(square !== selected && movable(square) ? square : null)
  }

  // First the piece, then the whole move.
  async function hint() {
    const { fen } = state
    const best = step.kind === 'do' ? uciOf(play(fen, step.line[state.n]).move) : (await opinion(fen))?.bestMove
    if (!best || state.over || state.fen !== fen) return
    state.helped = true
    setHelp((now) => ({ best, whole: Boolean(now) }))
    say(help ? 'Play the move the arrow shows.' : 'It starts with this piece.')
  }

  // The board fades in, so moving on to the next one feels calm.
  const seen = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(seen, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [])

  const highlights = {}
  if (shown.move) for (const square of [shown.move.from, shown.move.to]) highlights[square] = shown.grade === 'answer' ? BAD : colors.highlight
  if (selected) highlights[selected] = colors.highlight
  if (help && !help.whole) highlights[help.best.slice(0, 2)] = colors.highlight
  const position = useMemo(() => boardAt(shown.fen), [shown.fen])
  const targets = useMemo(
    () =>
      selected
        ? position
            .moves({ square: selected, verbose: true })
            .map((m) => ({ square: m.to, capture: Boolean(m.captured) }))
            .filter((t, i, all) => all.findIndex((o) => o.square === t.square) === i)
        : [],
    [selected, position]
  )
  const arrows = help?.whole ? [{ from: help.best.slice(0, 2), to: help.best.slice(2, 4) }] : []
  const mated = position.isCheckmate() ? position.turn() : null
  const size = Math.min(screen - MARGIN * 2, height - WORDS - FOOTER)

  return (
    <View style={styles.fill} onLayout={(e) => setHeight(Math.floor(e.nativeEvent.layout.height))}>
      <Says text={words.text} note={caption ?? `You’re ${me === 'w' ? 'White' : 'Black'}`} mood={words.mood} height={height - size - FOOTER}>
        {phase === 'done' && extra}
      </Says>
      <View style={styles.board}>
        {height > 0 && (
          <Animated.View style={{ opacity: seen, transform: [{ translateY: seen.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
            <Board
              fen={shown.fen}
              width={size}
              orientation={me === 'w' ? 'white' : 'black'}
              highlights={highlights}
              landing={shown.move?.to}
              targets={targets}
              arrows={arrows}
              badge={shown.move && shown.grade && shown.grade !== 'answer' ? { square: shown.move.to, category: shown.grade } : null}
              effect={mated ? 'mate' : null}
              mated={mated}
              canDrag={movable}
              onSquarePress={press}
              onDrop={tryMove}
            />
          </Animated.View>
        )}
      </View>
      <View style={styles.footer}>
        {phase === 'wrong' ? (
          <Button label="Try again" onPress={retry} />
        ) : phase === 'done' ? (
          <Button label={nextLabel} onPress={onNext} />
        ) : (
          <Button look="soft" label={help ? 'Show the move' : 'Hint'} disabled={phase !== 'yours' || help?.whole} onPress={hint} />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  board: { alignItems: 'center' },
  footer: { height: FOOTER, justifyContent: 'flex-end', paddingHorizontal: MARGIN + 6 },
})
