import Svg, { Circle, Path, Text } from 'react-native-svg'
import { CLASSIFICATION_INFO } from '../shared'
import { colors } from '../theme'

const stroke = (d) =>
  function Icon({ size = 24, color = colors.muted }) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={d} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    )
  }

export const ChevronIcon = stroke('M9 5l7 7-7 7')
export const FirstIcon = stroke('M7 5v14M18 5l-7 7 7 7')
export const PrevIcon = stroke('M15 5l-7 7 7 7')
export const NextIcon = stroke('M9 5l7 7-7 7')
export const LastIcon = stroke('M17 5v14M6 5l7 7-7 7')
export const RefreshIcon = stroke('M20 11a8 8 0 1 0-2.3 5.6M20 5v6h-6')
export const FlipIcon = stroke('M7 4v16M7 4L3.5 7.5M7 4l3.5 3.5M17 20V4M17 20l-3.5-3.5M17 20l3.5-3.5')
export const SwitchIcon = stroke('M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9')
export const SoundOnIcon = stroke('M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11')
export const SoundOffIcon = stroke('M4 10v4h3l5 4V6l-5 4zM16 10l5 5M21 10l-5 5')

export function CrownIcon({ size = 14, color = '#fff' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path fill={color} d="M3 7l4.5 3.5L12 4l4.5 6.5L21 7l-1.8 11H4.8z" />
    </Svg>
  )
}

const label = (text, size) => (
  <Text x="12" y={12 + size * 0.36} textAnchor="middle" fontSize={size} fontWeight="900" fill="#fff">
    {text}
  </Text>
)

const GLYPHS = {
  brilliant: label('!!', 13),
  best: <Path fill="#fff" d="M12 5.2l1.9 4.1 4.5.6-3.3 3.1.8 4.5-3.9-2.2-3.9 2.2.8-4.5-3.3-3.1 4.5-.6z" />,
  excellent: (
    <Path
      fill="#fff"
      d="M6 10.8h2.6v7H6.6a.6.6 0 0 1-.6-.6zm3.7 7v-7.1l2.5-4.4c.2-.4.6-.5 1-.4.8.3 1.1 1.1.9 1.8l-.6 2.2h3c.9 0 1.6.9 1.3 1.8l-1.3 4.8c-.2.8-1 1.3-1.8 1.3z"
    />
  ),
  good: <Path d="M6.8 12.4l3.6 3.6 7-7.2" fill="none" stroke="#fff" strokeWidth={2.8} />,
  book: (
    <Path
      fill="#fff"
      d="M5.6 7.1c2.1-.8 4.3-.5 5.9.8v9.6c-1.6-1.2-3.8-1.5-5.9-.7zm12.8 0c-2.1-.8-4.3-.5-5.9.8v9.6c1.6-1.2 3.8-1.5 5.9-.7z"
    />
  ),
  inaccuracy: label('?!', 12),
  mistake: label('?', 15),
  miss: <Path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth={3} />,
  blunder: label('??', 12),
}

export function CategoryIcon({ category, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="12" fill={CLASSIFICATION_INFO[category].color} />
      {GLYPHS[category]}
    </Svg>
  )
}
