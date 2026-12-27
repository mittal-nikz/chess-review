// Learn: every lesson on one path, and on a second page what to practise.
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../src/components/Button'
import Coach from '../src/components/Coach'
import { ChevronIcon, PrevIcon } from '../src/components/Icons'
import MiniBoard from '../src/components/MiniBoard'
import Path from '../src/components/Path'
import Points from '../src/components/Points'
import Press from '../src/components/Press'
import Progress from '../src/components/Progress'
import { Gradient } from '../src/components/Sky'
import Tabs from '../src/components/Tabs'
import Text from '../src/components/Text'
import LESSONS, { CHAPTERS, nextLesson } from '../src/learn/lessons'
import { TOPICS } from '../src/learn/puzzles'
import { summary } from '../src/learn/practice'
import { MOST_POINTS } from '../src/learn/points'
import { drawing, sideOf } from '../src/learn/talk'
import { useLearning, useOldGames } from '../src/learn/useLearning'
import { ratingSummary } from '../src/progress'
import { useGames } from '../src/state'
import { colors, round } from '../src/theme'

const OVERLAP = 28
const MARGIN = 24
const PICTURE = 104
// From this rating on, you surely know how the pieces move.
const KNOWS_RULES = 500
// Shown at once. The rest of the path follows when the page has arrived.
const FIRST_CHAPTERS = 2

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0)

function NextCard({ lesson, place, onPress }) {
  const { title, about, boards } = lesson
  const at = place?.at ?? 0
  const board = boards[at]
  const marks = useMemo(() => drawing(board.openDraw ?? board.turns?.[0].draw ?? board.draw).marks, [board])
  return (
    <View style={styles.next}>
      <Text style={styles.small}>{place ? 'Go on where you stopped' : 'Next for you'}</Text>
      <View style={styles.nextRow}>
        <MiniBoard fen={board.fen} side={sideOf(board)} marks={marks} size={PICTURE} />
        <View style={[styles.fill, { gap: 4 }]}>
          <Text style={styles.nextTitle}>{title}</Text>
          <Text style={styles.body}>
            {/[?!]$/.test(about) ? about : `${about}.`} {place ? `Board ${at + 1} of ${boards.length}.` : `About ${Math.round(boards.length * 0.35)} minutes.`}
          </Text>
        </View>
      </View>
      {place && <Progress done={at} of={boards.length} />}
      <Button label={place ? 'Continue' : 'Start'} onPress={onPress} />
    </View>
  )
}

// One quiet row for each thing you can also do.
function Row({ title, note, value, first, onPress }) {
  return (
    <Press style={[styles.row, !first && styles.line]} onPress={onPress} disabled={!onPress} accessibilityRole="button">
      <View style={styles.fill}>
        <Text style={styles.name}>{title}</Text>
        <Text style={styles.small}>{note}</Text>
      </View>
      {value !== undefined && (
        <Text number style={styles.value}>
          {value}
        </Text>
      )}
      {onPress && <ChevronIcon size={20} color={colors.muted} />}
    </Press>
  )
}

const Chapter = memo(function Chapter({ chapter, finished, places, points, next, width, onOpen }) {
  const { title, about, lessons } = chapter
  const states = useMemo(
    () =>
      lessons.map(({ id, boards }) => ({
        stars: finished[id]?.stars ?? 0,
        share: places[id] ? Math.max(0.08, places[id].at / boards.length) : 0,
        points: points[id] ?? null,
      })),
    [lessons, finished, places, points]
  )
  return (
    <View>
      <View style={styles.chapter}>
        <View style={styles.fill}>
          <Text style={styles.heading}>{title}</Text>
          <Text style={styles.small}>{about}</Text>
        </View>
        <Text number style={styles.count}>
          {states.filter(({ stars }) => stars).length} of {lessons.length}
        </Text>
      </View>
      <Path lessons={lessons} states={states} next={next} width={width} onOpen={onOpen} />
    </View>
  )
})

export default function LearnScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { width: screen } = useWindowDimensions()
  const { lessons, places, cards, puzzles, points, ready, reload } = useLearning()
  const { entries, stats, loading } = useGames()
  const [tab, setTab] = useState('lessons')
  const [whole, setWhole] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setWhole(true), 350)
    return () => clearTimeout(timer)
  }, [])
  const found = useRef(reload)
  found.current = reload
  useOldGames(() => found.current())
  const { due, ready: waiting, total } = summary(cards)
  const done = LESSONS.filter((lesson) => lessons[lesson.id]).length
  const earned = sum(Object.values(points))
  const rating = useMemo(() => ratingSummary(entries, stats)?.current ?? 0, [entries, stats])
  const next = ready && !loading ? nextLesson(lessons, places, total > 0 || rating >= KNOWS_RULES) : null
  const open = useRef((lesson) => router.push({ pathname: '/lesson', params: { id: lesson.id } })).current
  const tabs = useMemo(
    () => [
      { id: 'lessons', label: 'Lessons' },
      { id: 'practice', label: 'Practice', dot: waiting > 0 },
    ],
    [waiting > 0]
  )

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={{ paddingTop: insets.top, paddingBottom: OVERLAP + 20 }}>
          <Gradient id="learnSky" stops={colors.sky} />
          <Press style={styles.back} onPress={() => router.back()} hitSlop={6} accessibilityLabel="Back">
            <PrevIcon size={24} color={colors.onSky} />
          </Press>
          <View style={styles.header}>
            <View style={styles.fill}>
              <Text style={styles.title}>Learn</Text>
              <Text style={styles.onSky}>{done ? `${done} of ${LESSONS.length} lessons done` : 'One small step at a time'}</Text>
            </View>
            <Coach size={60} mood="happy" beat={done} />
          </View>
        </View>

        <View style={styles.sheet}>
          <Tabs tabs={tabs} at={tab} onChange={setTab} />
          {tab === 'lessons' ? (
            <>
              {next ? <NextCard lesson={next} place={places[next.id]} onPress={() => open(next)} /> : done < LESSONS.length && <View style={styles.waiting} />}
              {done > 0 && (
                <View style={styles.points}>
                  <Points count={Math.ceil((earned / MOST_POINTS) * 5)} size={11} />
                  <Text style={[styles.small, styles.fill]}>
                    {`${earned} of ${MOST_POINTS} points. You earn them when you use a lesson in your own games.`}
                  </Text>
                </View>
              )}
              {CHAPTERS.slice(0, whole ? undefined : FIRST_CHAPTERS).map((chapter) => (
                <Chapter
                  key={chapter.id}
                  chapter={chapter}
                  finished={lessons}
                  places={places}
                  points={points}
                  next={next}
                  width={screen - MARGIN * 2}
                  onOpen={open}
                />
              ))}
            </>
          ) : (
            <>
              <View>
                <Row
                  first
                  title="Your mistakes"
                  note={
                    !ready
                      ? ' '
                      : waiting
                        ? `${plural(waiting, 'position')} waiting${due ? `, ${due} from last time` : ' from your games'}`
                        : total
                          ? 'All done for now. More in a day or two'
                          : 'Review a game, and its mistakes wait here'
                  }
                  onPress={waiting > 0 ? () => router.push('/practice') : undefined}
                />
                <Row
                  title="Puzzles"
                  note={puzzles ? `${plural(puzzles.count, 'puzzle')} solved, always at your level` : 'More than 2,000, always at your level'}
                  value={puzzles?.rating}
                  onPress={() => router.push('/puzzles')}
                />
                <Row title="All openings" note="Search and play through 3,000 names" onPress={() => router.push('/openings')} />
              </View>
              <View>
                <Text style={styles.heading}>Puzzles by topic</Text>
                <View style={styles.topics}>
                  {Object.entries(TOPICS).map(([topic, label]) => (
                    <Press key={topic} style={styles.topic} onPress={() => router.push({ pathname: '/puzzles', params: { topic } })} accessibilityRole="button">
                      <Text style={styles.topicText}>{label}</Text>
                    </Press>
                  ))}
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  back: { width: 44, height: 48, marginLeft: 12, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 26, paddingRight: 24 },
  title: { color: colors.onSky, fontSize: 40, lineHeight: 48, fontWeight: 300, letterSpacing: -1.1 },
  onSky: { color: 'rgba(255, 255, 255, 0.86)', fontSize: 15 },
  sheet: {
    gap: 20,
    marginTop: -OVERLAP,
    paddingTop: 20,
    paddingHorizontal: MARGIN,
    borderTopLeftRadius: round(30),
    borderTopRightRadius: round(30),
    backgroundColor: colors.bg,
  },
  next: { gap: 14, padding: 18, borderRadius: round(24), backgroundColor: colors.soft },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  nextTitle: { fontSize: 23, lineHeight: 29, fontWeight: 500, letterSpacing: -0.4 },
  // Holds the place of the card until it's known.
  waiting: { height: 240, borderRadius: round(24), backgroundColor: colors.soft },
  points: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 4 },
  body: { color: colors.muted, fontSize: 15.5, lineHeight: 22 },
  chapter: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 14, marginBottom: 22, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  heading: { fontSize: 23, lineHeight: 29, fontWeight: 500, letterSpacing: -0.4 },
  count: { color: colors.muted, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  line: { borderTopWidth: 1, borderTopColor: colors.hair },
  value: { fontSize: 19, lineHeight: 24, fontWeight: 400, letterSpacing: -0.3 },
  name: { fontSize: 18, lineHeight: 24, fontWeight: 500 },
  small: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  topics: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 12 },
  topic: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: round(22), backgroundColor: colors.soft },
  topicText: { fontSize: 15, fontWeight: 500 },
})
