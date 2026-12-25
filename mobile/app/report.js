// How the game went, before stepping through the moves.
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import EvalGraph from '../src/components/EvalGraph'
import Press from '../src/components/Press'
import { RefreshIcon } from '../src/components/Icons'
import { Players, Stats } from '../src/components/Report'
import { useReview } from '../src/state'
import { colors } from '../src/theme'

export default function ReportScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const review = useReview()
  const { game, status, progress, total } = review
  if (!game) return <Redirect href="/" />

  const openBoard = (ply) => router.push({ pathname: '/board', params: { ply: String(ply) } })

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Players game={game} profiles={review.profiles} />
        <EvalGraph evals={review.evals} classifications={review.classifications} onSelectPly={openBoard} />

        {status === 'reviewing' && (
          <View style={styles.progress}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(progress / total) * 100}%` }]} />
            </View>
            <Text style={styles.muted}>
              Analysing {progress}/{total}
            </Text>
          </View>
        )}

        {status === 'error' ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{review.error}</Text>
            <Press style={[styles.button, styles.primary]} onPress={review.rerun}>
              <Text style={styles.primaryText}>Retry</Text>
            </Press>
          </View>
        ) : (
          <Stats accuracy={review.accuracy} counts={review.counts} />
        )}

        {game.opening ? <Text style={styles.opening}>{game.opening}</Text> : null}
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        {status === 'done' && (
          <Press style={[styles.button, styles.secondary]} onPress={review.rerun}>
            <RefreshIcon size={20} color={colors.text} />
            <Text style={styles.secondaryText}>Review again</Text>
          </Press>
        )}
        <Press style={[styles.button, styles.primary, styles.grow]} onPress={() => openBoard(0)}>
          <Text style={styles.primaryText}>Start review</Text>
        </Press>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 14 },
  muted: { color: colors.muted, fontSize: 13, fontVariant: ['tabular-nums'] },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.surface2 },
  fill: { height: '100%', backgroundColor: colors.accent },
  errorCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, gap: 12, alignItems: 'center' },
  errorText: { color: colors.text, textAlign: 'center' },
  opening: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  button: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  grow: { flex: 1 },
  primary: { backgroundColor: colors.accent, borderBottomWidth: 4, borderBottomColor: colors.accentDark },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  secondary: { backgroundColor: colors.surface2 },
  secondaryText: { color: colors.text, fontSize: 15, fontWeight: '700' },
})
