// How often you've used an idea in your own games, out of five.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import { FULL } from '../learn/points'
import { colors } from '../theme'

export default memo(function Points({ count, size = 9 }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`Used in ${count} of ${FULL} games`}>
      {Array.from({ length: FULL }, (_, i) => (
        <View key={i} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: i < count ? colors.gold : colors.line }} />
      ))}
    </View>
  )
})

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, paddingVertical: 2 },
})
