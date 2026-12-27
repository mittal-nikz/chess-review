import { StyleSheet, View } from 'react-native'
import { colors } from '../theme'

// A thin bar for how much of something is done.
export default function Progress({ done, of, light }) {
  return (
    <View style={[styles.track, light && styles.light]} accessibilityLabel={`${done} of ${of} done`}>
      <View style={[styles.fill, light && styles.lightFill, { width: `${(done / of) * 100}%` }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  track: { height: 5, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.line },
  fill: { height: 5, borderRadius: 3, backgroundColor: colors.accent },
  light: { backgroundColor: 'rgba(255, 255, 255, 0.28)' },
  lightFill: { backgroundColor: '#fff' },
})
