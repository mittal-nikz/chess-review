import { memo } from 'react'
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { colors } from '../theme'

const STAR = 'M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.4l-5.8 3.2 1.3-6.5L2.7 9.6l6.5-.8z'

export const Star = memo(function Star({ size, color = colors.gold }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={STAR} fill={color} stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
    </Svg>
  )
})

export default function Stars({ count, size = 16, gap = 2 }) {
  return (
    <View style={{ flexDirection: 'row', gap }} accessibilityLabel={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star key={n} size={size} color={n <= count ? colors.gold : colors.line} />
      ))}
    </View>
  )
}
