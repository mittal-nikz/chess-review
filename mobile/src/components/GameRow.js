// One game in a list: the opponent, how it went, and your accuracy if it has
// been reviewed.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Press from './Press'
import Text from './Text'
import { ChevronIcon } from './Icons'
import { capitalize, formatAccuracy, shortOpening } from '../format'
import { colors } from '../theme'

const RESULT = {
  win: ['Won', colors.win],
  loss: ['Lost', colors.loss],
  draw: ['Drawn', colors.muted],
}

export default memo(function GameRow({ entry, accuracy, onPress, first }) {
  const { game, side, outcome } = entry
  const opponent = side === 'white' ? game.black : game.white
  const mine = accuracy?.[side]
  const [word, color] = RESULT[outcome]
  return (
    <Press
      style={[styles.row, !first && styles.line]}
      scale={0.985}
      onPress={() => onPress(game)}
      accessibilityLabel={`Game against ${opponent.username}`}
      accessibilityHint={word}
    >
      <View style={styles.main}>
        <Text style={styles.name} numberOfLines={1}>
          {opponent.username} <Text number style={styles.rating}>{opponent.rating}</Text>
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          <Text style={[styles.result, { color }]}>{word}</Text>, {shortOpening(game.opening) || capitalize(game.timeClass)}
        </Text>
      </View>
      {mine === undefined || mine === null ? null : (
        <Text number style={styles.accuracy}>
          {formatAccuracy(mine)}
        </Text>
      )}
      <ChevronIcon size={18} color={colors.faint} />
    </Press>
  )
})

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  main: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: 500 },
  rating: { color: colors.muted, fontSize: 14, fontWeight: 400 },
  sub: { color: colors.muted, fontSize: 13.5 },
  result: { fontSize: 13.5, fontWeight: 600 },
  accuracy: { fontSize: 19, fontWeight: 400, letterSpacing: -0.4 },
})
