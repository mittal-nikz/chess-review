// The app's buttons: a filled pill, a soft pill, or a round one with an icon.
import { StyleSheet } from 'react-native'
import Press from './Press'
import Text from './Text'
import { colors, round } from '../theme'

export default function Button({ look = 'solid', label, icon: Icon, height = 56, textSize = 16.5, disabled, style, ...props }) {
  const solid = look === 'solid' && !disabled
  const ink = solid ? colors.onAccent : disabled ? colors.muted : colors.ink
  return (
    <Press
      accessibilityRole="button"
      {...props}
      disabled={disabled}
      scale={0.97}
      style={[
        styles.pill,
        { height, borderRadius: round(height / 2), backgroundColor: solid ? colors.accent : colors.soft },
        !label && { width: height, paddingHorizontal: 0 },
        style,
      ]}
    >
      {label ? (
        <Text style={{ color: ink, fontSize: textSize, fontWeight: 600 }} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
      {Icon && <Icon size={22} color={disabled ? colors.faint : ink} />}
    </Press>
  )
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 22 },
})
