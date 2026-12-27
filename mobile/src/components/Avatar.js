import { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Text from './Text'
import { colors } from '../theme'

export default function Avatar({ name, url, size = 48, radius = size * 0.3 }) {
  const [failed, setFailed] = useState(null)
  const shape = { width: size, height: size, borderRadius: radius }
  if (url && failed !== url) {
    return <Image source={{ uri: url }} style={[styles.image, shape]} onError={() => setFailed(url)} />
  }
  return (
    <View style={[styles.letterBox, shape]}>
      <Text style={[styles.letter, { fontSize: size * 0.42 }]}>{name?.[0]?.toUpperCase()}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  image: { backgroundColor: colors.soft },
  letterBox: { backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  letter: { color: colors.muted, fontWeight: 600 },
})
