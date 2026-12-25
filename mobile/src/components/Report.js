// The pieces of the report screen: the two players, accuracy and categories.
import { StyleSheet, Text, View } from 'react-native'
import Avatar from './Avatar'
import { CategoryIcon, CrownIcon } from './Icons'
import { CATEGORY_ORDER, CLASSIFICATION_INFO } from '../shared'
import { capitalize, formatAccuracy, gameResult } from '../format'
import { colors } from '../theme'

function Player({ player, avatar }) {
  const won = player.result === 'win'
  return (
    <View style={styles.player}>
      <View style={[styles.ring, won && styles.ringWon]}>
        <Avatar name={player.username} url={avatar} size={58} radius={14} />
      </View>
      {won && (
        <View style={styles.crown}>
          <CrownIcon />
        </View>
      )}
      <Text style={styles.name} numberOfLines={1}>
        {player.username}
      </Text>
      <Text style={styles.muted}>{player.rating}</Text>
    </View>
  )
}

export function Players({ game, profiles }) {
  return (
    <View style={styles.versus}>
      <Player player={game.white} avatar={profiles.white?.avatar} />
      <View style={styles.middle}>
        <Text style={styles.result}>{gameResult(game)}</Text>
        <Text style={styles.muted}>{capitalize(game.timeClass)}</Text>
      </View>
      <Player player={game.black} avatar={profiles.black?.avatar} />
    </View>
  )
}

export function Stats({ accuracy, counts }) {
  return (
    <View style={styles.card}>
      <View style={styles.accuracyRow}>
        <Text style={[styles.accuracy, styles.accuracyWhite]}>{formatAccuracy(accuracy.white)}</Text>
        <Text style={styles.accuracyLabel}>Accuracy</Text>
        <Text style={[styles.accuracy, styles.accuracyBlack]}>{formatAccuracy(accuracy.black)}</Text>
      </View>
      {CATEGORY_ORDER.map((category) => {
        const info = CLASSIFICATION_INFO[category]
        const count = (value) => (
          <Text style={[styles.count, value > 0 && { color: info.color }]}>{value}</Text>
        )
        return (
          <View key={category} style={styles.row}>
            {count(counts.w[category] || 0)}
            <View style={styles.categoryName}>
              <CategoryIcon category={category} />
              <Text style={styles.categoryLabel}>{info.label}</Text>
            </View>
            {count(counts.b[category] || 0)}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  versus: { flexDirection: 'row', gap: 8, paddingTop: 6 },
  player: { flex: 1, alignItems: 'center' },
  ring: { padding: 3, borderRadius: 17, borderWidth: 3, borderColor: 'transparent' },
  ringWon: { borderColor: colors.accent },
  crown: {
    position: 'absolute',
    top: -4,
    right: '22%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: colors.text, fontWeight: '700', fontSize: 15, marginTop: 4, maxWidth: '100%' },
  muted: { color: colors.muted, fontSize: 13 },
  middle: { alignItems: 'center', paddingTop: 20 },
  result: { color: colors.text, fontSize: 22, fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 14 },
  accuracyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  accuracy: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 12,
    paddingVertical: 10,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  accuracyWhite: { backgroundColor: colors.white, color: '#16181b' },
  accuracyBlack: { backgroundColor: colors.graphBack, color: '#fff' },
  accuracyLabel: { width: 86, textAlign: 'center', color: colors.muted, fontSize: 13, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  count: {
    flex: 1,
    textAlign: 'center',
    color: colors.muted,
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  categoryName: { width: 130, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 6 },
  categoryLabel: { color: colors.text, fontSize: 15, fontWeight: '600' },
})
