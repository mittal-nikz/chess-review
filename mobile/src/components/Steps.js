// How far along you are: one short bar for each board.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import { colors } from '../theme'

const COLOR = { clean: colors.accent, slipped: colors.gold }

export default memo(function Steps({ count, at, results }) {
  return (
    <View style={styles.row} accessibilityLabel={`${Math.min(at + 1, count)} of ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={[styles.step, { backgroundColor: COLOR[results[i]] ?? (i === at ? colors.faint : colors.line) }]}
        />
      ))}
    </View>
  )
})

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 5, paddingHorizontal: 24, paddingTop: 2 },
  step: { flex: 1, height: 5, borderRadius: 3 },
})
