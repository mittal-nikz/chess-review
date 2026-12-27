// One board of a lesson, talked through with the coach, who plays the other
// side. src/learn/talk.js explains how a board is written.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native'
import Board, { LANDS_AT } from './Board'
import Button from './Button'
import { PrevIcon } from './Icons'
import Says from './Says'
import { moveFeedback } from '../feedback'
import { asTurn, boardAt, other, play } from '../learn/motifs'
import { wayTo } from '../learn/stars'
import { comeback, drawing, NAMES, sideOf, tipFor } from '../learn/talk'
import { chanceFor } from '../shared'
import { colors } from '../theme'

const MARGIN = 16
// Room kept for the words, and for the buttons.
const WORDS = 190
const FOOTER = 56 + 18
// Losing less winning chance than this is losing nothing.
const SAFE = 8
// A move this close to the best one is a good one too, even if it's not the
// one the coach has in mind.
const CLOSE = { chance: 4, pawns: 0.8 }
// Playing it out: below the first a won position has slipped away, and above
// the second a draw is still being held.
const STILL_WON = 70
const STILL_DRAWN = 24
const TOO_LONG = 60
const LAST_MOVE = 'rgba(18, 52, 59, 0.17)'
const ANSWER = 'rgba(201, 71, 58, 0.5)'
const NOTHING = drawing()

const pawnsFor = ({ cp, mate, winner }, color) => {
  const white = winner ? (winner === 'w' ? 99 : -99) : mate ? Math.sign(mate) * 99 : (cp ?? 0) / 100
  return color === 'w' ? white : -white
}
// In how many moves this side can force checkmate, if it can.
const mateFor = ({ mate, winner }, color) => (winner === color ? 0 : mate && mate > 0 === (color === 'w') ? Math.abs(mate) : Infinity)

// `look` is the engine's opinion of a position, only needed for moves the
// lesson has no answer to. `onDone` hears once whether the board was solved
// without slips. `onBack` hears whether you had already started on it, and
// with `first` there's no board to go back to.
export default function Talk({ board, miss, note, look, soundOn, first, onDone, onNext, onBack, nextLabel = 'Continue' }) {
  const { width: screen } = useWindowDimensions()
  const [height, setHeight] = useState(0)
  const { turns = [], open, play: game } = board
  const me = sideOf(board)
  // Without a script you move freely: for the stars, or to play it out.
  const free = Boolean(board.stars || game)
  const start = free ? board : (turns[0] ?? {})
  const mineFirst = free || (turns.length > 0 && me === board.fen.split(' ')[1])
  const [shown, setShown] = useState({ fen: board.fen, move: null, grade: null })
  // open: the coach says something first. theirs: he's moving. yours: your
  // move. checking: he's looking at it. answer: he's showing what's wrong with
  // it. wrong: take it back. said: right, and there's more. done: on to the
  // next board.
  const [phase, setPhase] = useState(mineFirst ? 'yours' : !turns.length ? 'done' : open ? 'open' : 'theirs')
  const [words, setWords] = useState({ text: mineFirst ? start.ask : (open ?? ''), mood: 'calm' })
  const [drawn, setDrawn] = useState(() => drawing(mineFirst ? start.draw : board.openDraw))
  const [stars, setStars] = useState(board.stars ?? [])
  const [helped, setHelped] = useState(0)
  const [selected, setSelected] = useState(null)
  // Where the board really stands; it may be showing a wrong try.
  const state = useRef({
    fen: board.fen,
    move: null,
    n: 0,
    cue: { text: start.ask, drawn },
    tries: 0,
    slips: 0,
    begun: false,
    told: false,
    opinions: {},
    over: false,
  }).current

  const timers = useRef([])
  const later = (ms, act) => timers.current.push(setTimeout(act, ms))
  // Boards for beginners may have no kings, and the engine can't do without.
  const kings = /K.* /.test(board.fen) && /k.* /.test(board.fen)
  const ask = (fen) => (kings ? look(fen) : Promise.resolve(null))
  const opinion = (fen) => (state.opinions[fen] ??= ask(fen))
  useEffect(() => {
    if (phase === 'done') onDone({ clean: true })
    else if (phase === 'theirs') later(750, theirs)
    else if (phase === 'yours') opinion(board.fen)
    return () => {
      state.over = true
      timers.current.forEach(clearTimeout)
    }
  }, [])

  const show = (made, grade = null) => {
    setShown({ fen: made.chess.fen(), move: made.move, grade })
    moveFeedback(made.move, soundOn, made.chess.isCheckmate() ? 'mate' : null, LANDS_AT.mate)
  }
  const say = (text, mood = 'calm') => setWords({ text, mood })
  const advance = (made) => {
    state.fen = made.chess.fen()
    state.move = made.move
    state.n += 1
  }
  const finish = () => {
    setPhase('done')
    onDone({ clean: state.slips === 0 && !state.told })
  }
  // Your move, with something to say about it.
  function wait(text, sketch) {
    state.cue = { text, drawn: sketch }
    state.tries = 0
    say(text)
    setDrawn(sketch)
    setHelped(0)
    setPhase('yours')
    opinion(state.fen)
  }

  // The coach plays his next move, and then it's up to you.
  function theirs() {
    const turn = turns[state.n]
    const made = play(state.fen, turn.move)
    setPhase('theirs')
    setDrawn(NOTHING)
    show(made)
    advance(made)
    later(400, () => {
      const next = turns[state.n]
      if (next) return wait([turn.say, next.ask].filter(Boolean).join(' '), drawing(turn.sayDraw, next.draw))
      say(turn.say)
      setDrawn(drawing(turn.sayDraw))
      return finish()
    })
  }

  // `over` ends the board, even if the script goes on.
  function right(made, text, sketch, over = false) {
    state.begun = true
    setShown((now) => ({ ...now, grade: 'best' }))
    setDrawn(drawing(sketch))
    say(text, 'happy')
    advance(made)
    if (over || state.n === turns.length) return finish()
    return setPhase('said')
  }

  // Shows the coach's answer on the board, so you can see what's wrong.
  function refuse(text, reply, slip = true) {
    state.tries += 1
    if (slip) state.slips += 1
    setPhase('answer')
    setShown((now) => ({ ...now, grade: slip ? 'mistake' : 'good' }))
    setDrawn(NOTHING)
    say(text, slip ? 'worried' : 'calm')
    if (reply) later(700, () => show(reply, 'answer'))
    later(reply ? 1150 : 250, () => setPhase('wrong'))
  }

  // The engine's opinions before and after a move, or null if we've moved on.
  async function weigh(made) {
    setPhase('checking')
    const [before, after] = await Promise.all([opinion(state.fen), ask(made.chess.fen())])
    return state.over ? null : { before, after }
  }

  async function follow(made) {
    const turn = turns[state.n]
    const { san } = made.move
    if (san === turn.move) return right(made, turn.say, turn.sayDraw)
    if (turn.also?.[san]) return right(made, turn.also[san], null, true)
    if (turn.wrong?.[san]) {
      const [text, reply] = turn.wrong[san]
      return refuse(text, reply && play(made.chess.fen(), reply))
    }
    if (made.chess.isCheckmate()) {
      return right(made, turn.move.endsWith('#') ? 'That’s checkmate too. Well done!' : 'Checkmate! That’s even better than what I had in mind.', null, true)
    }
    if (made.chess.isStalemate()) return refuse('Stalemate! I can’t move, but my king isn’t in check. So it’s only a draw.')
    const result = await weigh(made)
    if (!result) return undefined
    const { before, after } = result
    const missed = turn.miss ?? miss
    if (!before || !after) return refuse(missed)
    const loss = chanceFor(before, me) - chanceFor(after, me)
    if (turn.safe && loss < SAFE) return right(made, turn.safe, null, true)
    const answer = loss >= CLOSE.chance && comeback({ fen: state.fen, made, before, after })
    if (answer) return refuse(answer.text, answer.reply)
    const quick = mateFor(before, me)
    if (quick <= 3 && mateFor(after, me) >= quick) {
      return refuse(quick === 1 ? 'You’re winning, but you can give checkmate in one move. Look again.' : 'That wins too, but there’s a quicker checkmate. Look again.')
    }
    if (loss < CLOSE.chance && pawnsFor(before, me) - pawnsFor(after, me) < CLOSE.pawns) {
      return refuse('That’s a good move too, but I had another one in mind. Look again.', null, false)
    }
    return refuse(missed)
  }

  // Taking all the stars. It's always your turn, unless you stop on a square
  // where the coach can take you.
  function gather(made) {
    const { to, piece, promotion } = made.move
    const taker = made.chess.attackers(to, other(me))[0]
    if (taker) {
      const guard = NAMES[made.chess.get(taker).type]
      return refuse(`My ${guard} guards that square, so it takes your ${NAMES[promotion ?? piece]}.`, play(made.chess.fen(), taker + to))
    }
    const left = stars.filter((square) => square !== to)
    setStars(left)
    advance(made)
    state.fen = asTurn(state.fen, me)
    state.begun = true
    // Guarded squares stay marked, but an arrow was only for the first move.
    if (left.length) return wait(state.cue.text, state.cue.drawn.guide ? NOTHING : state.cue.drawn)
    const extra = state.n > board.best
    if (extra) state.slips += 1
    setShown((now) => ({ ...now, grade: 'best' }))
    setDrawn(drawing(board.sayDraw))
    say(extra ? `You got there in ${state.n} moves. It can be done in ${board.best}. Go back if you want to find out how.` : board.say, 'happy')
    return finish()
  }

  // Finishing a won position against the engine, or holding a drawn one.
  async function playOn(made) {
    const holding = game.goal === 'hold'
    const { chess } = made
    if (chess.isCheckmate() || (holding && chess.isDraw())) return right(made, board.say, board.sayDraw, true)
    if (chess.isStalemate()) return refuse('Stalemate! I can’t move, but my king isn’t in check. So it’s only a draw.')
    if (chess.isDraw()) return refuse('Now nobody can win any more, so it’s a draw.')
    const result = await weigh(made)
    if (!result) return undefined
    const { before, after } = result
    if (!after) return refuse('Let me think about that again.', null, false)
    const reply = play(chess.fen(), after.bestMove)
    if (chanceFor(after, me) < (holding ? STILL_DRAWN : STILL_WON)) {
      const answer = before && comeback({ fen: state.fen, made, before, after })
      return refuse(answer?.text ?? (holding ? 'Now I can win this. Take it back and look again.' : 'Now you can’t win any more. Take it back and look again.'), reply)
    }
    if (game.goal === 'promote' && made.move.promotion) return right(made, board.say, board.sayDraw, true)
    advance(made)
    state.begun = true
    if (holding && state.n >= game.moves) return right(made, board.say, board.sayDraw, true)
    if (state.n >= TOO_LONG) {
      state.fen = board.fen
      state.move = null
      state.n = 0
      return refuse('This is taking long. Let’s start this board again, you’ll be quicker now.', null, false)
    }
    setPhase('theirs')
    return later(280, () => {
      show(reply)
      state.fen = reply.chess.fen()
      state.move = reply.move
      if (holding && reply.chess.isDraw()) {
        say(board.say, 'happy')
        return finish()
      }
      return later(320, () => wait(tipFor(board.tips, reply.chess, me), NOTHING))
    })
  }

  // The move to help with: the next one in the script, or the best there is.
  async function wanted() {
    const { fen } = state
    const best = board.stars ? wayTo(fen, stars, me) : game ? (await opinion(fen))?.bestMove : turns[state.n].move
    return best && !state.over && state.fen === fen ? play(fen, best).move : null
  }
  async function hint() {
    const move = await wanted()
    if (!move) return
    // Once you're playing it out, only the position itself can tell.
    const { hint: text, hintDraw } = game ? {} : free ? board : turns[state.n]
    setHelped(1)
    say(text ?? `It starts with your ${NAMES[move.piece]}.`)
    setDrawn(drawing(hintDraw ?? `gold ${move.from}`))
  }
  async function tell() {
    const move = await wanted()
    if (!move) return
    const { from, to, piece, captured, san } = move
    state.told = true
    setHelped(2)
    say(
      san.startsWith('O-O')
        ? `Castle: move your king from ${from} to ${to}.`
        : captured
          ? `Take on ${to} with your ${NAMES[piece]}.`
          : `Move your ${NAMES[piece]} from ${from} to ${to}.`
    )
    setDrawn(drawing(`green ${from}${to}`))
  }
  // The more often you're wrong, the more he helps.
  function takeBack() {
    setShown({ fen: state.fen, move: state.move, grade: null })
    setPhase('yours')
    if (board.part !== 'see' && state.tries > 2) return tell()
    if (board.part !== 'see' && state.tries === 2) return hint()
    say(state.cue.text)
    setHelped(0)
    return setDrawn(state.cue.drawn)
  }

  // Why the rules don't allow a move that looks possible: the king.
  function forbid(from, to) {
    const now = boardAt(state.fen)
    const piece = now.get(from)
    if (piece?.color !== me || now.get(to)?.color === me || !now.attackers(to, me).includes(from)) return
    if (piece.type === 'p' && !now.get(to)) return say('A pawn only goes diagonally when there’s something to take.')
    const guard = now.attackers(to, other(me))[0]
    if (piece.type === 'k') say(guard ? `Your king can’t go there. My ${NAMES[now.get(guard).type]} guards that square.` : 'Your king can’t go there. He would still be in check.')
    else if (now.isCheck()) say('Your king is in check. First get him out of it.')
    else say(`Your ${NAMES[piece.type]} can’t leave. It stands between your king and my attack.`)
  }

  function tryMove(from, to) {
    if (phase !== 'yours') return false
    const made = play(state.fen, from + to)
    if (!made) {
      forbid(from, to)
      return false
    }
    setSelected(null)
    show(made)
    if (board.stars) gather(made)
    else if (game) playOn(made)
    else follow(made)
    return true
  }
  const position = useMemo(() => boardAt(phase === 'yours' ? state.fen : shown.fen), [shown.fen, phase])
  const movable = (square) => phase === 'yours' && position.get(square)?.color === me
  const press = (square) => {
    if (phase === 'wrong') return takeBack()
    if (selected && tryMove(selected, square)) return undefined
    return setSelected(square !== selected && movable(square) ? square : null)
  }

  // The board fades in, so moving on to the next one feels calm.
  const seen = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(seen, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [])

  const highlights = {}
  if (shown.move) for (const square of [shown.move.from, shown.move.to]) highlights[square] = shown.grade === 'answer' ? ANSWER : LAST_MOVE
  Object.assign(highlights, drawn.marks)
  if (selected) highlights[selected] = colors.highlight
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
  const mated = position.isCheckmate() ? position.turn() : null
  const size = Math.min(screen - MARGIN * 2, height - WORDS - FOOTER)

  const main =
    phase === 'open' || phase === 'said'
      ? { label: 'Continue', onPress: theirs }
      : phase === 'done'
        ? { label: nextLabel, onPress: onNext }
        : phase === 'wrong' || phase === 'answer'
          ? { label: 'Take it back', disabled: phase === 'answer', onPress: takeBack }
          : phase === 'checking'
            ? { label: 'Let me see…', disabled: true }
            : phase === 'yours' && drawn.guide
              ? { label: 'Follow the arrow', disabled: true }
              : { look: 'soft', label: helped ? 'Show me the move' : 'Hint', disabled: phase !== 'yours', onPress: helped ? tell : hint }

  return (
    <View style={styles.fill} onLayout={(e) => setHeight(Math.floor(e.nativeEvent.layout.height))}>
      <Says text={words.text} note={note ?? (board.real ? 'From a real game' : null)} mood={words.mood} height={height - size - FOOTER} />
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
              arrows={drawn.arrows}
              stars={stars}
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
        <Button
          look="soft"
          icon={PrevIcon}
          disabled={['theirs', 'checking', 'answer'].includes(phase) || (first && !state.begun && phase !== 'wrong')}
          onPress={() => (phase === 'wrong' ? takeBack() : onBack(state.begun))}
          accessibilityLabel="Go back"
        />
        <Button key={main.label} style={styles.fill} {...main} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  board: { alignItems: 'center' },
  footer: { height: FOOTER, flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: MARGIN },
})
