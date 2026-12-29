// The first screen: your rating over time, how you're doing, and your latest
// games.
import { useEffect, useMemo, useState } from 'react'
import { RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from './Avatar'
import Button from './Button'
import GameRow from './GameRow'
import { DownIcon, LookIcon } from './Icons'
import Players from './Players'
import Press from './Press'
import { Dot, Gradient, SkyCurve } from './Sky'
import Text from './Text'
import { makeCurve } from '../curve'
import { capitalize, formatAccuracy } from '../format'
import { useOpenGame, useRefresh, useSummaries } from '../hooks'
import { summary } from '../learn/practice'
import { useLearning } from '../learn/useLearning'
import { averageAccuracy, ratingSummary, winRate } from '../progress'
import { useGames, useUser } from '../state'
import { colors, round } from '../theme'

const SHOWN = 6
const GRAPH = 190
const OVERLAP = 28
const HEADER = 58

function Rating({ rating }) {
  const { width } = useWindowDimensions()
  const { timeClass, current, best, change, history } = rating
  const curve = useMemo(() => {
    const low = Math.min(...history)
    const high = Math.max(...history)
    return makeCurve(
      history.map((value) => ((value - low) / (high - low || 1)) * 100),
      width,
      GRAPH,
      { top: 22, bottom: OVERLAP + 26 }
    )
  }, [history, width])
  const last = history.length - 1
  return (
    <View>
      <View style={styles.rating}>
        <Text style={styles.onSky}>{capitalize(timeClass)} rating</Text>
        <Text style={styles.huge}>
          {current}
        </Text>
        <Text style={styles.onSky}>
          {change === 0 ? 'the same as a month ago' : `${change > 0 ? 'up' : 'down'} ${Math.abs(change)} in 30 days`}
          {best ? `, best ${best}` : ''}
        </Text>
      </View>
      <View style={{ height: GRAPH }}>
        <SkyCurve id="ratingLight" curve={curve} width={width} height={GRAPH} />
        {last > 0 && (
          <View style={{ position: 'absolute', left: curve.xs[last] - 9, top: curve.ys[last] }}>
            <Dot size={11} />
          </View>
        )}
      </View>
    </View>
  )
}

const Figure = ({ label, value, note }) => (
  <View style={styles.figure}>
    <Text style={styles.small}>{label}</Text>
    <Text number style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </Text>
    <Text style={styles.small}>{note}</Text>
  </View>
)

function Figures({ entries, average }) {
  const lately = entries.slice(0, 20)
  const count = (outcome) => lately.filter((e) => e.outcome === outcome).length
  const rate = (side) => {
    const value = winRate(entries, side)
    return value === null ? '–' : `${value}%`
  }
  return (
    <View style={styles.figures}>
      <Figure label={`Last ${lately.length}`} value={`${count('win')}–${count('loss')}–${count('draw')}`} note="won, lost, drawn" />
      <Figure
        label="Accuracy"
        value={formatAccuracy(average?.value)}
        note={average ? `over ${average.games} game${average.games === 1 ? '' : 's'}` : 'no reviews yet'}
      />
      <Figure label="Wins as White" value={rate('white')} note={`${rate('black')} as Black`} />
    </View>
  )
}

export default function Home({ username }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { players, describePlayer } = useUser()
  const { entries, stats, profile, loading, error, reload } = useGames()
  const summaries = useSummaries()
  const openGame = useOpenGame()
  const refresh = useRefresh()
  const waiting = summary(useLearning().cards).ready
  const rating = useMemo(() => ratingSummary(entries, stats), [entries, stats])
  const [choosing, setChoosing] = useState(false)
  const avatar = profile?.avatar ?? players.find((p) => p.name === username)?.avatar

  useEffect(() => {
    describePlayer(username, {
      ...(profile?.avatar && { avatar: profile.avatar }),
      ...(rating && { rating: `${capitalize(rating.timeClass)} ${rating.current}` }),
    })
  }, [username, profile, rating])

  // These don't need your games, or the internet.
  const more = (
    <View style={styles.pair}>
      <Button look="soft" style={styles.grow} label={waiting ? `Learn, ${waiting} to practise` : 'Learn'} onPress={() => router.push('/learn')} />
      <Button look="soft" style={styles.grow} label="Free board" onPress={() => router.push('/free')} />
    </View>
  )

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl {...refresh} colors={[colors.accent]} progressBackgroundColor="#fff" tintColor={colors.onSky} progressViewOffset={insets.top} />
        }
      >
        <View style={{ paddingTop: insets.top }}>
          <Gradient id="homeSky" stops={colors.sky} />
          <View style={styles.header}>
            <Press style={styles.who} onPress={() => setChoosing(true)} accessibilityRole="button" accessibilityLabel={`${username}, switch player`}>
              <Avatar name={username} url={avatar} size={38} radius={19} />
              <Text style={styles.name} numberOfLines={1}>
                {username}
              </Text>
              <DownIcon size={18} color={colors.onSky} />
            </Press>
            <Press style={styles.icon} onPress={() => router.push('/looks')} accessibilityLabel="Choose a look">
              <LookIcon size={22} color={colors.onSky} />
            </Press>
          </View>
          {rating ? <Rating rating={rating} /> : <View style={styles.noRating} />}
        </View>

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
          {loading &&
            [56, 84, 56, 56, 56].map((height, i) => (
              <View key={i} style={[styles.skeleton, { height, opacity: 1 - i * 0.15 }]} />
            ))}

          {error && (
            <>
              <Text style={styles.message}>{error}</Text>
              <Button label="Try again" onPress={reload} />
            </>
          )}

          {entries.length > 0 && (
            <>
              <View style={styles.actions}>
                <Button label="Review latest game" onPress={() => openGame(entries[0].game)} />
                {more}
              </View>
              <Figures entries={entries} average={averageAccuracy(entries, summaries)} />
              <View>
                <View style={styles.between}>
                  <Text style={styles.heading}>Recent games</Text>
                  <Press onPress={() => router.push('/games')} hitSlop={12}>
                    <Text style={styles.link}>See all</Text>
                  </Press>
                </View>
                {entries.slice(0, SHOWN).map((entry, i) => (
                  <GameRow key={entry.game.url} entry={entry} accuracy={summaries[entry.game.url]} onPress={openGame} first={i === 0} />
                ))}
              </View>
            </>
          )}

          {!loading && !error && entries.length === 0 && <Text style={styles.message}>No games to show yet.</Text>}
          {!loading && entries.length === 0 && more}
        </View>
      </ScrollView>
      {choosing && <Players top={insets.top + HEADER} onClose={() => setChoosing(false)} />}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1 },
  header: { height: HEADER, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingLeft: 24, paddingRight: 14 },
  who: { flexShrink: 1, height: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flexShrink: 1, color: colors.onSky, fontSize: 17, fontWeight: 500 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rating: { paddingHorizontal: 26, paddingTop: 10 },
  noRating: { height: 150 },
  onSky: { color: 'rgba(255, 255, 255, 0.88)', fontSize: 15.5 },
  huge: { color: colors.onSky, fontSize: 68, lineHeight: 78, fontWeight: 300, letterSpacing: -3 },
  sheet: {
    flexGrow: 1,
    gap: 24,
    marginTop: -OVERLAP,
    paddingTop: 24,
    paddingHorizontal: 24,
    borderTopLeftRadius: round(30),
    borderTopRightRadius: round(30),
    backgroundColor: colors.bg,
  },
  actions: { gap: 10 },
  pair: { flexDirection: 'row', gap: 10 },
  grow: { flexGrow: 1, paddingHorizontal: 12 },
  figures: { flexDirection: 'row', gap: 14 },
  figure: { flex: 1 },
  small: { color: colors.muted, fontSize: 12.5 },
  value: { fontSize: 25, lineHeight: 34, fontWeight: 400, letterSpacing: -0.6 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  heading: { fontSize: 19, fontWeight: 500, letterSpacing: -0.3 },
  link: { color: colors.accent, fontSize: 15, fontWeight: 600 },
  skeleton: { borderRadius: round(20), backgroundColor: colors.soft },
  message: { fontSize: 16, lineHeight: 23, textAlign: 'center', marginTop: 12 },
})
