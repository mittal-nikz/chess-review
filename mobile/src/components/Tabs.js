// Two or three pages under one title, with a thumb that slides to the one
// you're on.
import { memo, useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Press from './Press'
import Text from './Text'
import { colors, round } from '../theme'

const PAD = 4

// `tabs` is a list of { id, label, dot }: a dot says something is waiting there.
export default memo(function Tabs({ tabs, at, onChange }) {
  const [width, setWidth] = useState(0)
  const index = tabs.findIndex(({ id }) => id === at)
  const slide = useRef(new Animated.Value(index)).current
  const part = (width - PAD * 2) / tabs.length
  useEffect(() => {
    Animated.timing(slide, { toValue: index, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [index])

  return (
    <View style={styles.track} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityRole="tablist">
      {width > 0 && <Animated.View style={[styles.thumb, { width: part, transform: [{ translateX: Animated.multiply(slide, part) }] }]} />}
      {tabs.map(({ id, label, dot }) => (
        <Press key={id} style={styles.tab} onPress={() => onChange(id)} accessibilityRole="tab" accessibilityState={{ selected: id === at }}>
          <Text style={[styles.label, id === at && styles.on]}>{label}</Text>
          {dot && <View style={styles.dot} />}
        </Press>
      ))}
    </View>
  )
})

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: PAD, borderRadius: round(26), backgroundColor: colors.soft },
  thumb: { position: 'absolute', top: PAD, bottom: PAD, left: PAD, borderRadius: round(22), backgroundColor: colors.card },
  tab: { flex: 1, flexDirection: 'row', gap: 6, height: 44, alignItems: 'center', justifyContent: 'center' },
  label: { color: colors.muted, fontSize: 16, fontWeight: 500 },
  on: { color: colors.ink, fontWeight: 600 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold },
})
