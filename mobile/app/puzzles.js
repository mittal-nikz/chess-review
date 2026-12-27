// Puzzles, one after another, always close to your level.
import { useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SoundOffIcon, SoundOnIcon } from '../src/components/Icons'
import Puzzle from '../src/components/Puzzle'
import Text from '../src/components/Text'
import TopBar from '../src/components/TopBar'
import { useSoundSetting } from '../src/feedback'
import { newRating, pickPuzzle, startRating, stepFor, TOPICS } from '../src/learn/puzzles'
import { useJudge } from '../src/learn/useJudge'
import { ratingSummary } from '../src/progress'
import { useGames } from '../src/state'
import { loadPuzzles, savePuzzles } from '../src/storage'
import { colors, look } from '../src/theme'

export default function PuzzlesScreen() {
  const insets = useSafeAreaInsets()
  const { topic } = useLocalSearchParams()
  const { entries, stats } = useGames()
  const look = useJudge()
  const [soundOn, toggleSound] = useSoundSetting()
  const [mine, setMine] = useState(null)
  const [puzzle, setPuzzle] = useState(null)
  const [change, setChange] = useState(null)
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    loadPuzzles().then((saved) => {
      const start = saved ?? { rating: startRating(ratingSummary(entries, stats)?.current), count: 0, seen: {} }
      setMine(start)
      setPuzzle(pickPuzzle(topic, start.rating, start.seen))
    })
  }, [])

  const step = useMemo(() => puzzle && stepFor(puzzle), [puzzle])
  const onDone = ({ clean }) => {
    const rating = newRating(mine.rating, puzzle.rating, clean, mine.count)
    const now = { rating, count: mine.count + 1, seen: { ...mine.seen, [puzzle.id]: 1 } }
    setChange(rating - mine.rating)
    setStreak(clean ? streak + 1 : 0)
    setMine(now)
    savePuzzles(now)
  }
  const onNext = () => {
    setChange(null)
    setPuzzle(pickPuzzle(topic, mine.rating, mine.seen))
  }
  const menu = useMemo(
    () => [{ label: soundOn ? 'Turn sound off' : 'Turn sound on', icon: soundOn ? SoundOnIcon : SoundOffIcon, onPress: toggleSound }],
    [soundOn]
  )

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 14 }]}>
      <StatusBar style={look.dark ? 'light' : 'dark'} />
      <TopBar title={TOPICS[topic] ?? 'Puzzles'} items={menu} />
      {mine && (
        <View style={styles.bar}>
          <Text number style={styles.rating}>
            {mine.rating}
          </Text>
          {change !== null && (
            <Text number style={[styles.change, { color: change >= 0 ? colors.win : colors.loss }]}>
              {change >= 0 ? `+${change}` : change}
            </Text>
          )}
          <Text style={styles.small}>{streak > 1 ? `${streak} in a row` : 'your puzzle rating'}</Text>
        </View>
      )}
      {step && (
        <Puzzle
          key={`${mine.count - (change === null ? 0 : 1)} ${puzzle.id}`}
          step={step}
          look={look}
          soundOn={soundOn}
          onDone={onDone}
          onNext={onNext}
          extra={
            <Text style={styles.small}>
              {puzzle.topics.map((t) => TOPICS[t]).join(', ')}. Level {puzzle.rating}
            </Text>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', alignItems: 'baseline', gap: 9, paddingHorizontal: 24, paddingTop: 2 },
  rating: { fontSize: 30, lineHeight: 36, fontWeight: 300, letterSpacing: -0.8 },
  change: { fontSize: 17, fontWeight: 600 },
  small: { color: colors.muted, fontSize: 14, lineHeight: 20 },
})
