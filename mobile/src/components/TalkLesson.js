// A whole lesson in the talking style: its boards one after the other, and at
// the end what to remember. It goes on where you stopped last time.
import { useEffect, useMemo, useRef, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from './Button'
import Coach from './Coach'
import { NextIcon, RefreshIcon, SoundOffIcon, SoundOnIcon } from './Icons'
import Parts from './Parts'
import Points from './Points'
import Stars from './Stars'
import Talk from './Talk'
import Text from './Text'
import TopBar from './TopBar'
import { useSoundSetting } from '../feedback'
import LESSONS from '../learn/lessons'
import { answer } from '../learn/practice'
import { SKILLS } from '../learn/skills'
import { finishLesson, keepPlace, placeIn } from '../learn/useLearning'
import { useJudge } from '../learn/useJudge'
import { colors, look, round } from '../theme'

// Only the boards you solve yourself count.
function starsFor(boards, results) {
  const slips = boards.filter((board, i) => board.part !== 'see' && results[i] === 'slipped').length
  const share = slips / boards.filter((board) => board.part !== 'see').length
  return share <= 0.1 ? 3 : share <= 0.35 ? 2 : 1
}

export default function TalkLesson({ lesson }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const look = useJudge()
  const [soundOn, toggleSound] = useSoundSetting()
  const { boards, title } = lesson
  // Null until we know where you stopped.
  const [at, setAt] = useState(null)
  const [results, setResults] = useState([])
  const [run, setRun] = useState(0)
  useEffect(() => {
    placeIn(lesson).then((place) => {
      setResults(place?.results ?? [])
      setAt(place?.at ?? 0)
    })
  }, [])

  const go = (to, now = results) => {
    keepPlace(lesson, to > 0 && to < boards.length ? { at: to, results: now } : null)
    setAt(to)
  }
  const onDone = ({ clean }) => {
    setResults((now) => Object.assign([...now], { [at]: clean ? 'clean' : 'slipped' }))
    // Boards you slipped on come back in practice.
    if (!clean && boards[at].part !== 'see') answer({ id: `lesson:${lesson.id}:${at}`, lessonStep: [lesson.id, at] }, false)
  }
  const onNext = () => {
    if (at === boards.length - 1) finishLesson(lesson, starsFor(boards, results))
    go(at + 1)
  }
  // Back to the start of this board, or to the one before it.
  const onBack = (begun) => (begun ? setRun(run + 1) : go(at - 1))

  const act = useRef({})
  act.current = {
    restart: () => {
      setResults([])
      setRun(run + 1)
      go(0, [])
    },
    skip: () => at < boards.length && onNext(),
  }
  const playing = at !== null && at < boards.length
  const menu = useMemo(
    () => [
      { label: 'Start again', icon: RefreshIcon, onPress: () => act.current.restart() },
      ...(playing ? [{ label: 'Skip this board', icon: NextIcon, onPress: () => act.current.skip() }] : []),
      { label: soundOn ? 'Turn sound off' : 'Turn sound on', icon: soundOn ? SoundOnIcon : SoundOffIcon, onPress: toggleSound },
    ],
    [soundOn, playing]
  )
  const next = LESSONS[LESSONS.indexOf(lesson) + 1]

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 14 }]}>
      <StatusBar style={look.dark ? 'light' : 'dark'} />
      <TopBar title={playing ? `${title}, ${at + 1} of ${boards.length}` : title} items={menu} />
      {at !== null && <Parts boards={boards} at={at} results={results} />}
      {playing && (
        <Talk
          key={`${run} ${at}`}
          board={boards[at]}
          miss={lesson.miss}
          look={look}
          soundOn={soundOn}
          first={at === 0}
          onDone={onDone}
          onNext={onNext}
          onBack={onBack}
          nextLabel={at === boards.length - 1 ? 'Finish' : 'Continue'}
        />
      )}
      {at === boards.length && (
        <>
          <ScrollView contentContainerStyle={styles.end} showsVerticalScrollIndicator={false}>
            <Coach size={96} mood="happy" beat="done" />
            <Text style={styles.title}>You did it!</Text>
            <Stars count={starsFor(boards, results)} size={34} gap={6} />
            <View style={styles.card}>
              <Text style={styles.small}>What to remember</Text>
              {lesson.remember.map((line, i) => (
                <View key={line} style={styles.line}>
                  <View style={styles.number}>
                    <Text number style={styles.numberText}>
                      {i + 1}
                    </Text>
                  </View>
                  <Text style={styles.lineText}>{line}</Text>
                </View>
              ))}
            </View>
            {SKILLS.includes(lesson.id) && (
              <View style={styles.points}>
                <Points count={0} size={11} />
                <Text style={[styles.small, styles.fill]}>Now use it in your own games. Every reviewed game where you do gives you a point.</Text>
              </View>
            )}
            {boards.some((board, i) => board.part !== 'see' && results[i] === 'slipped') && (
              <Text style={[styles.small, styles.centred]}>The boards you slipped on will come back in practice tomorrow.</Text>
            )}
          </ScrollView>
          <View style={styles.buttons}>
            {lesson.topic && <Button label="Practise it with puzzles" onPress={() => router.replace({ pathname: '/puzzles', params: { topic: lesson.topic } })} />}
            {next ? (
              <Button
                look={lesson.topic ? 'soft' : 'solid'}
                label={`Next: ${next.title}`}
                onPress={() => router.replace({ pathname: '/lesson', params: { id: next.id } })}
              />
            ) : (
              <Button look="soft" label="Back to Learn" onPress={() => router.back()} />
            )}
          </View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  end: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 24, paddingVertical: 16 },
  title: { fontSize: 32, lineHeight: 40, fontWeight: 300, letterSpacing: -0.8, textAlign: 'center' },
  card: { alignSelf: 'stretch', gap: 14, marginTop: 14, padding: 20, borderRadius: round(24), backgroundColor: colors.soft },
  line: { flexDirection: 'row', gap: 13 },
  number: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent },
  numberText: { color: colors.onAccent, fontSize: 13.5, fontWeight: 600 },
  lineText: { flex: 1, fontSize: 17, lineHeight: 25 },
  points: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 6 },
  fill: { flex: 1 },
  small: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  centred: { textAlign: 'center' },
  buttons: { gap: 10, paddingHorizontal: 22, paddingTop: 8 },
})
