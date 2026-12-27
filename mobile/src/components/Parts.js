// How far along a lesson you are: its three parts, with a short bar for each
// board.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Text from './Text'
import { PARTS } from '../learn/talk'
import { colors } from '../theme'

const COLOR = { clean: colors.accent, slipped: colors.gold }

export default memo(function Parts({ boards, at, results }) {
  const now = boards[at]?.part
  return (
    <View style={styles.row} accessible accessibilityLabel={`Board ${Math.min(at + 1, boards.length)} of ${boards.length}`}>
      {Object.entries(PARTS).map(([part, label]) => {
        const mine = boards.flatMap((board, i) => (board.part === part ? [i] : []))
        const over = !now || mine.at(-1) < at
        return (
          <View key={part} style={{ flex: mine.length, gap: 6 }}>
            <View style={styles.bars}>
              {mine.map((i) => (
                <View key={i} style={[styles.bar, { backgroundColor: COLOR[results[i]] ?? (i === at ? colors.faint : colors.line) }]} />
              ))}
            </View>
            <Text style={[styles.label, over && styles.over, part === now && styles.now]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, paddingHorizontal: 24, paddingTop: 2 },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 5, borderRadius: 3 },
  label: { color: colors.faint, fontSize: 13, lineHeight: 17, fontWeight: 500 },
  over: { color: colors.muted },
  now: { color: colors.ink, fontWeight: 600 },
})
