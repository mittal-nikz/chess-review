import { StyleSheet, Text as NativeText } from 'react-native'
import { fontFor } from '../fonts'
import { colors } from '../theme'

// Text in the app's own font; the weight still comes from the style. `number`
// gives every digit the same width, so changing numbers don't jiggle.
export default function Text({ style, number, ...props }) {
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {}
  return (
    <NativeText
      maxFontSizeMultiplier={1.15}
      {...props}
      style={[styles.base, number && styles.number, rest, { fontFamily: rest.fontFamily ?? fontFor(Number(fontWeight) || 400) }]}
    />
  )
}

const styles = StyleSheet.create({
  base: { includeFontPadding: false, color: colors.ink },
  number: { fontVariant: ['tabular-nums'] },
})
