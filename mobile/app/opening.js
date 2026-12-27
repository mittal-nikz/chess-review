// One opening on the board. It plays itself first; then step through it, follow
// one of the named moves that come next, or try a move of your own.
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, ScrollView, StyleSheet, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Board from '../src/components/Board'
import { Balance, BALANCE_HEIGHT } from '../src/components/BoardParts'
import Button from '../src/components/Button'
import { ChevronIcon, FlipIcon, NextIcon, PrevIcon, SoundOffIcon, SoundOnIcon } from '../src/components/Icons'
import Press from '../src/components/Press'
import { Gradient } from '../src/components/Sky'
import Text from '../src/components/Text'
import TopBar from '../src/components/TopBar'
import { moveFeedback, useSoundSetting } from '../src/feedback'
import { START } from '../src/learn/lessons/setup'
import { follow, lessonFor, movesIn, nextMoves, openingOf } from '../src/learn/openings'
import { useJudge } from '../src/learn/useJudge'
import { applyMoves, evalToWinPercent } from '../src/shared'
import { colors, look } from '../src/theme'

const MARGIN = 16
const BUTTON = 54
const WORDS_HEIGHT = 116
const LINE_HEIGHT = 46
// About how many letters fit under the name. When only the count would wrap,
// it gets a line of its own.
const ONE_LINE = 55
// Always leave room for a few of the next moves.
const NEXT_HEIGHT = 160
// Playing it through: the first move waits for the page to arrive, and long
// lines go a little faster.
const FIRST_MS = 480
const paceFor = (count) => Math.max(330, Math.min(620, 5200 / count))

const numbered = (san, ply) => `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '…'} ${san}`

// All the moves in one row, with the one on the board marked.
const Line = memo(function Line({ sans, ply, width, onPick }) {
  const row = useRef(null)
  const places = useRef([]).current
  const show = (animated) => {
    const place = places[Math.max(0, ply - 1)]
    if (place) row.current?.scrollTo({ x: Math.max(0, place.x + place.width / 2 - width / 2), animated })
  }
  useEffect(() => show(true), [ply, sans])
  return (
    <ScrollView ref={row} horizontal style={{ width, height: LINE_HEIGHT, flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.line}>
      {sans.map((san, i) => {
        const on = i + 1 === ply
        return (
          <Press
            key={i}
            style={[styles.word, on && styles.wordOn]}
            onPress={() => onPick(i + 1)}
            onLayout={(e) => {
              places[i] = e.nativeEvent.layout
              if (on) show(false)
            }}
            accessibilityRole="button"
          >
            <Text number style={[styles.wordText, on && styles.wordTextOn, i >= ply && { color: colors.muted }]}>
              {i % 2 ? san : `${i / 2 + 1}. ${san}`}
            </Text>
          </Press>
        )
      })}
    </ScrollView>
  )
})

const Next = memo(function Next({ next, ply, onPlay }) {
  return next.map(({ san, name, towards }, i) => (
    <Press key={san} style={[styles.next, i > 0 && styles.hair]} onPress={() => onPlay(san)} accessibilityRole="button">
      <Text number style={styles.nextMove}>
        {numbered(san, ply + 1)}
      </Text>
      <Text style={[styles.nextName, towards && { color: colors.muted }]} numberOfLines={1}>
        {towards ? `Towards ${name}` : name}
      </Text>
      <ChevronIcon size={18} color={colors.faint} />
    </Press>
  ))
})

export default function OpeningScreen() {
  const params = useLocalSearchParams()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [soundOn, toggleSound] = useSoundSetting()
  const [sans, setSans] = useState(() => (params.line ? params.line.split(' ') : []))
  const [ply, setPly] = useState(0)
  const [playing, setPlaying] = useState(sans.length > 0)
  const [flipped, setFlipped] = useState(false)
  const [selected, setSelected] = useState(null)
  const [area, setArea] = useState(null)

  // Every position of the line, with the name it goes by. A position without a
  // name of its own keeps the last one.
  const steps = useMemo(() => {
    const chess = applyMoves(START, [])
    let opening = null
    let named = 0
    const list = [{ fen: START, move: null, opening, named }]
    sans.forEach((san, i) => {
      const move = chess.move(san)
      const found = openingOf(move.after)
      if (found) {
        opening = found
        named = i + 1
      }
      list.push({ fen: move.after, move, opening, named })
    })
    return list
  }, [sans])
  const { fen, move, opening, named } = steps[ply]
  // The same position can be reached in another order; then its own branch of
  // the tree says what comes next.
  const next = useMemo(
    () => nextMoves(follow(sans.slice(0, ply)) ?? (named === ply ? opening?.node : null), opening),
    [sans, ply]
  )

  function show(at, line = sans) {
    setSelected(null)
    if (at === ply && line === sans) return
    const shown = at > ply ? applyMoves(fen, []).move(line[ply]) : move
    moveFeedback(shown, soundOn)
    setSans(line)
    setPly(at)
  }
  const goTo = (at) => {
    setPlaying(false)
    show(Math.max(0, Math.min(sans.length, at)))
  }
  function playSan(san) {
    setPlaying(false)
    show(ply + 1, sans[ply] === san ? sans : [...sans.slice(0, ply), san])
  }
  function playMove(from, to) {
    let made
    try {
      made = applyMoves(fen, []).move({ from, to, promotion: 'q' })
    } catch {
      return false
    }
    playSan(made.san)
    return true
  }
  const movable = (square) => {
    const chess = applyMoves(fen, [])
    return chess.get(square)?.color === chess.turn()
  }
  function pressSquare(square) {
    setPlaying(false)
    if (selected && playMove(selected, square)) return
    setSelected(square !== selected && movable(square) ? square : null)
  }
  const stepOn = () => (ply < sans.length ? goTo(ply + 1) : next[0] && playSan(next[0].san))
  // Moves you tried after the named ones are left out.
  function replay() {
    setSelected(null)
    setSans(sans.slice(0, steps.at(-1).named || sans.length))
    setPly(0)
    setPlaying(true)
  }

  useEffect(() => {
    if (!playing) return undefined
    if (ply >= sans.length) {
      setPlaying(false)
      return undefined
    }
    const timer = setTimeout(() => show(ply + 1), ply ? paceFor(sans.length) : FIRST_MS)
    return () => clearTimeout(timer)
  }, [playing, ply, sans])

  // Who's better, once the moves have stopped.
  const look = useJudge()
  const known = useRef({}).current
  const [, judged] = useState(0)
  useEffect(() => {
    if (playing || known[fen]) return undefined
    let left = false
    const timer = setTimeout(async () => {
      const evaluation = await look(fen)
      if (evaluation) known[fen] = evaluation
      if (!left) judged((n) => n + 1)
    }, 320)
    return () => {
      left = true
      clearTimeout(timer)
    }
  }, [fen, playing])
  const evaluation = known[fen]
  const chance = useRef(50)
  if (evaluation) chance.current = evalToWinPercent(evaluation)

  const highlights = {}
  if (move) for (const square of [move.from, move.to]) highlights[square] = colors.highlight
  let targets = []
  if (selected) {
    highlights[selected] = colors.highlight
    targets = applyMoves(fen, [])
      .moves({ square: selected, verbose: true })
      .map((m) => ({ square: m.to, capture: Boolean(m.captured) }))
      .filter((t, i, list) => list.findIndex((other) => other.square === t.square) === i)
  }

  const act = useRef({})
  act.current = { goTo, playSan }
  const onPick = useRef((at) => act.current.goTo(at)).current
  const onPlay = useRef((san) => act.current.playSan(san)).current

  const lesson = lessonFor(opening)
  const others = opening?.family.names.length ?? 0
  const menu = useMemo(
    () => [
      { label: 'Flip the board', icon: FlipIcon, onPress: () => setFlipped((f) => !f) },
      { label: soundOn ? 'Turn sound off' : 'Turn sound on', icon: soundOn ? SoundOnIcon : SoundOffIcon, onPress: toggleSound },
    ],
    [soundOn]
  )

  // The name fades in when it changes.
  const title = opening?.head ?? 'The start'
  const tail = opening ? opening.tail : 'Pick a first move below, or play one on the board.'
  // Further on, the name only stands for the moves it began with.
  const length =
    opening && (named < ply ? `first ${movesIn(named).replace(/^1 /, '')}` : `${movesIn(named)}${named % 2 ? ', Black to reply' : ' each'}`)
  const shown = useRef(new Animated.Value(1)).current
  useEffect(() => {
    shown.setValue(0)
    Animated.timing(shown, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [title, tail, length])

  const width = area ? area.width - MARGIN * 2 : 0
  const boardSize = area ? Math.min(width, area.height - WORDS_HEIGHT - BALANCE_HEIGHT - LINE_HEIGHT - NEXT_HEIGHT) : 0

  return (
    <View style={styles.screen}>
      <StatusBar style={look.dark ? 'light' : 'dark'} />
      <View style={styles.mist}>
        <Gradient id="openingMist" stops={[colors.mist, colors.bg]} />
      </View>
      <TopBar title={opening?.eco ?? ''} items={menu} />
      <View style={styles.area} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {boardSize > 0 && (
          <>
            <View style={styles.words}>
              <Animated.View style={{ opacity: shown.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }}>
                <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
                  {title}
                </Text>
                <Text number style={styles.tail} numberOfLines={2} adjustsFontSizeToFit>
                  {tail}
                  {tail && length ? (tail.length <= ONE_LINE && tail.length + length.length > ONE_LINE - 5 ? '\n' : '  ·  ') : ''}
                  <Text number style={styles.length}>
                    {length}
                  </Text>
                </Text>
              </Animated.View>
              <View style={styles.links}>
                {lesson && (
                  <Press onPress={() => router.push({ pathname: '/lesson', params: { id: lesson } })} hitSlop={10} accessibilityRole="button">
                    <Text style={styles.link}>Take the lesson</Text>
                  </Press>
                )}
                {others > 1 && (
                  <Press onPress={() => router.push({ pathname: '/openings', params: { family: opening.family.name } })} hitSlop={10} accessibilityRole="button">
                    <Text number style={[styles.link, lesson && styles.quiet]}>
                      See all {others} names
                    </Text>
                  </Press>
                )}
              </View>
            </View>
            <Balance evaluation={evaluation} chance={flipped ? 100 - chance.current : chance.current} width={boardSize} />
            <Board
              fen={fen}
              width={boardSize}
              orientation={flipped ? 'black' : 'white'}
              highlights={highlights}
              landing={move?.to}
              targets={targets}
              canDrag={movable}
              onSquarePress={pressSquare}
              onDrop={playMove}
            />
            <Line sans={sans} ply={ply} width={area.width} onPick={onPick} />
            {next.length > 0 && (
              <Text number style={styles.heading}>
                {ply % 2 ? 'Black' : 'White'} can play next: {next.length} named move{next.length === 1 ? '' : 's'}
              </Text>
            )}
            <ScrollView style={styles.list} contentContainerStyle={styles.listInside} showsVerticalScrollIndicator={false}>
              {next.length > 0 ? (
                <Next next={next} ply={ply} onPlay={onPlay} />
              ) : (
                <Text style={styles.end}>
                  {named === ply ? 'The named moves end here. From now on it’s your own game.' : 'No name for this one. You’ve left the named openings.'}
                </Text>
              )}
            </ScrollView>
          </>
        )}
      </View>
      <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
        <Button
          look="soft"
          height={BUTTON}
          icon={PrevIcon}
          disabled={ply === 0}
          onPress={() => goTo(ply - 1)}
          onLongPress={() => goTo(0)}
          accessibilityLabel="Previous move"
        />
        <Button
          height={BUTTON}
          style={styles.fill}
          disabled={!sans.length}
          label={playing ? 'Pause' : ply > 0 && ply < sans.length ? 'Play on' : 'Play it again'}
          onPress={() => (playing ? setPlaying(false) : ply > 0 && ply < sans.length ? setPlaying(true) : replay())}
        />
        <Button
          look="soft"
          height={BUTTON}
          icon={NextIcon}
          disabled={ply === sans.length && !next.length}
          onPress={stepOn}
          onLongPress={() => goTo(sans.length)}
          accessibilityLabel="Next move"
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  mist: { position: 'absolute', left: 0, right: 0, top: 0, height: 340 },
  area: { flex: 1, alignItems: 'center' },
  words: { height: WORDS_HEIGHT, alignSelf: 'stretch', paddingHorizontal: 24, paddingTop: 2 },
  title: { fontSize: 27, lineHeight: 34, fontWeight: 400, letterSpacing: -0.7 },
  tail: { color: colors.muted, fontSize: 15, lineHeight: 20, marginTop: 1 },
  length: { fontSize: 15, lineHeight: 20, fontWeight: 600 },
  links: { flexDirection: 'row', gap: 22, marginTop: 'auto', marginBottom: 10 },
  link: { color: colors.accent, fontSize: 15, lineHeight: 21, fontWeight: 600 },
  quiet: { color: colors.muted, fontWeight: 500 },
  line: { alignItems: 'center', gap: 2, paddingHorizontal: MARGIN, paddingTop: 6 },
  word: { height: 32, paddingHorizontal: 9, borderRadius: 10, justifyContent: 'center' },
  wordOn: { backgroundColor: colors.soft },
  wordText: { fontSize: 15, fontWeight: 500 },
  wordTextOn: { fontWeight: 600 },
  heading: { alignSelf: 'stretch', paddingHorizontal: 24, paddingTop: 4, paddingBottom: 2, color: colors.muted, fontSize: 14, lineHeight: 20 },
  list: { flex: 1, alignSelf: 'stretch' },
  listInside: { paddingHorizontal: 24, paddingBottom: 8 },
  next: { height: 47, flexDirection: 'row', alignItems: 'center', gap: 12 },
  hair: { borderTopWidth: 1, borderTopColor: colors.hair },
  nextMove: { width: 76, fontSize: 15.5, fontWeight: 600 },
  nextName: { flex: 1, fontSize: 15.5 },
  end: { color: colors.muted, fontSize: 15, lineHeight: 21, paddingTop: 8 },
  controls: { flexDirection: 'row', gap: 12, paddingHorizontal: MARGIN, paddingTop: 8 },
})
