// A touch of old paper over the whole app. A plain see-through picture, so it
// costs next to nothing while things move under it.
import { Image, StyleSheet, View } from 'react-native'

export default function Paper() {
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Image source={require('../../assets/paper.webp')} style={styles.fill} resizeMode="cover" fadeDuration={0} />
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
})
