// Practice: your own mistakes, one position at a time. With a `ply` it's a
// single one, opened from the review.
import { useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../src/components/Button'
import Coach from '../src/components/Coach'
import { RemoveIcon, SoundOffIcon, SoundOnIcon } from '../src/components/Icons'
import Press from '../src/components/Press'
import Puzzle from '../src/components/Puzzle'
import Steps from '../src/components/Steps'
import Talk from '../src/components/Talk'
import Text from '../src/components/Text'
import TopBar from '../src/components/TopBar'
import { useSoundSetting } from '../src/feedback'
import { lessonById } from '../src/learn/lessons'
import { answer, cardFor, forget, sessionFrom } from '../src/learn/practice'
import { useJudge } from '../src/learn/useJudge'
import { sideFor } from '../src/shared'
import { useReview, useUser } from '../src/state'
import { loadCards } from '../src/storage'
import { colors, look } from '../src/theme'

// A waiting position as a step for the puzzle player, or as a board to talk
// through if it comes from a lesson.
function stepOf(card) {
  if (card.lessonStep) {
    const [id, index] = card.lessonStep
    const { boards, title, miss } = lessonById[id] ?? {}
    const board = boards?.[index]
    // Lessons change, and the boards that only show something need no practice.
    return board && board.part !== 'see' && { board, miss, caption: `From the lesson: ${title}` }
  }
  return {
    kind: 'avoid',
    fen: card.fen,
    tempting: card.played,
    before: card.before,
    say: `You played ${card.played}. ${card.bad} Find something better.`,
    after: card.good.endsWith('was stronger.') ? `Well found. ${card.better} was the engine’s choice.` : card.good,
    caption: `Against ${card.against}, move ${Math.ceil(card.ply / 2)}`,
  }
}

export default function PracticeScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams()
  const { username } = useUser()
  const { game, moves, evals } = useReview()
  const look = useJudge()
  const [soundOn, toggleSound] = useSoundSetting()
  const single = params.ply !== undefined
  const [cards, setCards] = useState(null)
  const [at, setAt] = useState(0)
  const [results, setResults] = useState([])
  const [run, setRun] = useState(0)
  // A position you slip on comes round once more, but only the first try counts.
  const graded = useRef(new Set())

  useEffect(() => {
    // What's waiting belongs to whoever is signed in.
    if (username === undefined) return
    if (single) {
      const side = game && sideFor(game, username)
      setCards(side ? [cardFor({ game, side, moves, evals, ply: Number(params.ply) })] : [])
    } else loadCards().then((saved) => setCards(sessionFrom(saved.cards).filter(stepOf)))
  }, [username])

  const card = cards?.[at]
  const step = useMemo(() => card && stepOf(card), [card])
  const onDone = ({ clean }) => {
    setResults((now) => [...now.slice(0, at), clean ? 'clean' : 'slipped'])
    if (graded.current.has(card.id)) return
    graded.current.add(card.id)
    answer(card, clean)
    // One more go at the end.
    if (!clean && !single) setCards((now) => [...now, card])
  }
  const leave = useRef(() => {})
  leave.current = () => {
    forget(card.id)
    setCards((now) => now.filter((c) => c.id !== card.id))
  }
  const menu = useMemo(
    () => [
      ...(single || !card || card.lessonStep ? [] : [{ label: 'Don’t ask me this one', icon: RemoveIcon, onPress: () => leave.current() }]),
      { label: soundOn ? 'Turn sound off' : 'Turn sound on', icon: soundOn ? SoundOnIcon : SoundOffIcon, onPress: toggleSound },
    ],
    [soundOn, card, single]
  )
  const onNext = () => (single ? router.back() : setAt(at + 1))
  const lesson = card && !card.lessonStep ? lessonById[card.lesson] : null
  const slipped = new Set(cards?.filter((c, i) => results[i] === 'slipped').map((c) => c.id))
  const right = graded.current.size - slipped.size

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 14 }]}>
      <StatusBar style={look.dark ? 'light' : 'dark'} />
      <TopBar title={single ? 'Try it again' : 'Practice'} items={menu} />
      {cards && !single && cards.length > 0 && <Steps count={cards.length} at={at} results={results} />}
      {step?.board && (
        <Talk
          key={`${at} ${card.id} ${run}`}
          first
          board={step.board}
          miss={step.miss}
          note={step.caption}
          look={look}
          soundOn={soundOn}
          onDone={onDone}
          onNext={onNext}
          onBack={() => setRun(run + 1)}
        />
      )}
      {step && !step.board && (
        <Puzzle
          key={`${at} ${card.id}`}
          step={step}
          caption={step.caption}
          look={look}
          soundOn={soundOn}
          onDone={onDone}
          onNext={onNext}
          nextLabel={single ? 'Back to the game' : 'Next'}
          extra={
            <View style={styles.more}>
              {card.habit && <Text style={styles.habit}>{card.habit}</Text>}
              {lesson && (
                <Press onPress={() => router.push({ pathname: '/lesson', params: { id: lesson.id } })} hitSlop={8} accessibilityRole="button">
                  <Text style={styles.link}>Lesson: {lesson.title}</Text>
                </Press>
              )}
            </View>
          }
        />
      )}
      {cards && !step && (
        <View style={styles.end}>
          <Coach size={104} mood="happy" beat="done" />
          <Text style={styles.title}>{results.length ? 'That’s it for now' : 'Nothing to practise yet'}</Text>
          <Text style={styles.body}>
            {results.length
              ? right === graded.current.size
                ? 'You found every one. They’ll come back now and then, to make sure they stick.'
                : `You found ${right} of ${graded.current.size}. The right ones come back later and later, and the others tomorrow.`
              : 'Review a game first. The mistakes in it will be waiting for you here.'}
          </Text>
          <Button style={styles.wide} label="Done" onPress={() => router.back()} />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  more: { gap: 8 },
  habit: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  link: { color: colors.accent, fontSize: 15, fontWeight: 600 },
  end: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 32 },
  title: { fontSize: 30, lineHeight: 38, fontWeight: 300, letterSpacing: -0.7, textAlign: 'center' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  wide: { alignSelf: 'stretch', marginTop: 14 },
})
