import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from './Avatar'
import Press from './Press'
import { ChevronIcon, SwitchIcon } from './Icons'
import { getPlayerProfile, getRecentGames, outcomeFor, sideFor } from '../shared'
import { capitalize, dayLabel, formatAccuracy, shortOpening } from '../format'
import { loadSummaries } from '../storage'
import { useReview, useUser } from '../state'
import { colors } from '../theme'

const FILTERS = [
  ['all', 'All'],
  ['win', 'Wins'],
  ['loss', 'Losses'],
  ['draw', 'Draws'],
]
const LETTER = { win: 'W', loss: 'L', draw: 'D' }
const RESULT_COLOR = { win: colors.win, loss: colors.loss, draw: colors.draw }

function GameCard({ entry, accuracy, onPress }) {
  const { game, side, outcome } = entry
  const opponent = side === 'white' ? game.black : game.white
  const opening = shortOpening(game.opening)
  const mine = accuracy?.[side]
  return (
    <Press style={styles.card} onPress={() => onPress(game)} accessibilityLabel={`Game against ${opponent.username}`}>
      <View style={[styles.badge, { backgroundColor: RESULT_COLOR[outcome] }]}>
        <Text style={styles.badgeText}>{LETTER[outcome]}</Text>
      </View>
      <View style={styles.cardMain}>
        <View style={styles.opponent}>
          <View style={[styles.sideDot, side === 'white' ? styles.sideWhite : styles.sideBlack]} />
          <Text style={styles.opponentName} numberOfLines={1}>
            {opponent.username}
          </Text>
          <Text style={styles.rating}>{opponent.rating}</Text>
        </View>
        <Text style={styles.sub} numberOfLines={1}>
          {capitalize(game.timeClass)}
          {opening ? ` · ${opening}` : ''}
        </Text>
      </View>
      {mine === undefined || mine === null ? (
        <ChevronIcon size={20} />
      ) : (
        <View style={styles.accuracy}>
          <Text style={styles.accuracyValue}>{formatAccuracy(mine)}</Text>
          <Text style={styles.accuracyLabel}>accuracy</Text>
        </View>
      )}
    </Press>
  )
}

export default function GamesList({ username }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { setUsername } = useUser()
  const { open } = useReview()
  const [games, setGames] = useState(null)
  const [error, setError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [profile, setProfile] = useState(null)
  const [summaries, setSummaries] = useState({})
  const [filter, setFilter] = useState('all')

  const load = useCallback(async () => {
    setError(null)
    try {
      setGames(await getRecentGames(username))
    } catch (err) {
      setError(
        err.status === 404
          ? `No chess.com account found for "${username}".`
          : 'Could not reach chess.com. Check your internet connection.'
      )
    }
  }, [username])

  useEffect(() => {
    load()
    getPlayerProfile(username).then(setProfile)
  }, [load, username])

  // Pick up accuracy for games reviewed since this screen was last shown.
  useFocusEffect(
    useCallback(() => {
      loadSummaries().then(setSummaries)
    }, [])
  )

  const entries = useMemo(
    () =>
      (games ?? []).flatMap((game) => {
        const side = sideFor(game, username)
        return side ? [{ game, side, outcome: outcomeFor(game, side) }] : []
      }),
    [games, username]
  )

  const sections = useMemo(() => {
    const days = []
    for (const entry of entries) {
      if (filter !== 'all' && entry.outcome !== filter) continue
      const title = dayLabel(entry.game.endTime)
      if (days.at(-1)?.title !== title) days.push({ title, data: [] })
      days.at(-1).data.push(entry)
    }
    return days
  }, [entries, filter])

  const recent = entries.slice(0, 20)
  const tally = (outcome) => recent.filter((e) => e.outcome === outcome).length

  const openGame = (game) => {
    open(game)
    router.push('/report')
  }

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const header = (
    <View>
      {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Press style={styles.retry} onPress={load}>
            <Text style={styles.retryText}>Try again</Text>
          </Press>
        </View>
      )}
      {recent.length > 0 && (
        <>
          <View style={styles.form}>
            <View style={styles.formSummary}>
              <Text style={styles.formTitle}>Last {recent.length} games</Text>
              <Text style={styles.muted}>
                {tally('win')} won · {tally('loss')} lost · {tally('draw')} drawn
              </Text>
            </View>
            <View style={styles.formStrip}>
              {[...recent].reverse().map((e) => (
                <View key={e.game.url} style={[styles.formCell, { backgroundColor: RESULT_COLOR[e.outcome] }]} />
              ))}
            </View>
          </View>
          <View style={styles.chips}>
            {FILTERS.map(([value, label]) => (
              <Press
                key={value}
                style={[styles.chip, filter === value && styles.chipActive]}
                onPress={() => setFilter(value)}
              >
                <Text style={[styles.chipText, filter === value && styles.chipTextActive]}>{label}</Text>
              </Press>
            ))}
          </View>
        </>
      )}
    </View>
  )

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Avatar name={username} url={profile?.avatar} size={46} />
        <View style={styles.title}>
          <Text style={styles.name} numberOfLines={1}>
            {username}
          </Text>
          <Text style={styles.muted}>Game review</Text>
        </View>
        <Press style={styles.iconButton} onPress={() => setUsername('')} accessibilityLabel="Switch account">
          <SwitchIcon size={22} />
        </Press>
      </View>

      {!games && !error ? (
        <View style={styles.loading}>
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i} style={[styles.skeleton, { opacity: 1 - i * 0.13 }]} />
          ))}
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(entry) => entry.game.url}
          renderItem={({ item }) => (
            <GameCard entry={item} accuracy={summaries[item.game.url]} onPress={openGame} />
          )}
          renderSectionHeader={({ section }) => <Text style={styles.day}>{section.title}</Text>}
          ListHeaderComponent={header}
          ListEmptyComponent={games ? <Text style={styles.empty}>No games to show.</Text> : null}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              colors={[colors.accent]}
              progressBackgroundColor={colors.surface2}
              tintColor={colors.accent}
            />
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  title: { flex: 1 },
  name: { color: colors.text, fontSize: 21, fontWeight: '800' },
  muted: { color: colors.muted, fontSize: 13 },
  iconButton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  loading: { paddingHorizontal: 16, gap: 8 },
  skeleton: { height: 64, borderRadius: 14, backgroundColor: colors.surface },
  errorCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, alignItems: 'center', gap: 12 },
  errorText: { color: colors.text, textAlign: 'center' },
  retry: { backgroundColor: colors.accent, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '800' },
  form: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, gap: 10 },
  formSummary: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 },
  formTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  formStrip: { flexDirection: 'row', gap: 3 },
  formCell: { flex: 1, height: 20, borderRadius: 4 },
  chips: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.text },
  chipText: { color: colors.muted, fontSize: 14, fontWeight: '700' },
  chipTextActive: { color: colors.bg },
  day: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 8,
  },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  badge: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  cardMain: { flex: 1, gap: 2 },
  opponent: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sideDot: { width: 10, height: 10, borderRadius: 3 },
  sideWhite: { backgroundColor: '#fff' },
  sideBlack: { backgroundColor: '#000', borderWidth: 1, borderColor: '#79828d' },
  opponentName: { flexShrink: 1, color: colors.text, fontWeight: '700', fontSize: 16 },
  rating: { color: colors.muted, fontSize: 13 },
  sub: { color: colors.muted, fontSize: 13 },
  accuracy: { alignItems: 'flex-end' },
  accuracyValue: { color: colors.text, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  accuracyLabel: { color: colors.muted, fontSize: 10 },
})
