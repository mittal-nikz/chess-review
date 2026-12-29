import { memo } from 'react'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { CLASSIFICATION_INFO } from '../shared'
import { colors } from '../theme'

const stroke = (d, width = 2.4) =>
  function Icon({ size = 24, color = colors.muted }) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    )
  }

export const ChevronIcon = stroke('M9 5l7 7-7 7')
export const PrevIcon = stroke('M15 5l-7 7 7 7')
export const NextIcon = stroke('M9 5l7 7-7 7')
export const RefreshIcon = stroke('M20 11a8 8 0 1 0-2.3 5.6M20 5v6h-6')
export const FlipIcon = stroke('M7 4v16M7 4L3.5 7.5M7 4l3.5 3.5M17 20V4M17 20l-3.5-3.5M17 20l3.5-3.5')
export const SoundOnIcon = stroke('M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11')
export const SoundOffIcon = stroke('M4 10v4h3l5 4V6l-5 4zM16 10l5 5M21 10l-5 5')

export const DownIcon = stroke('M6 9.5l6 6 6-6')
export const PlusIcon = stroke('M12 5v14M5 12h14')
export const RemoveIcon = stroke('M6 6l12 12M18 6L6 18')
export const SearchIcon = stroke('M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3L20 20')

export const CheckIcon = stroke('M5 12.5l4.5 4.5L19 7.5', 2.8)
export const PasteIcon = stroke('M9 4h6v3.5H9zM9 5.5H6V20h12V5.5h-3', 2.2)
export const TrashIcon = stroke('M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12')
const EYE = 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z'
export const EyeIcon = stroke(`${EYE}M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z`, 2)
export const EyeOffIcon = stroke(`${EYE}M4 20L20 4`, 2)
// A painter's palette.
export function LookIcon({ size = 24, color = colors.muted }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.7-2.1-.5-1.5.3-2.9 1.9-2.9H18a2.6 2.6 0 0 0 2.6-2.8C20.2 7.4 16.6 3.5 12 3.5z"
        fill="none"
        stroke={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {[
        [8, 12.4],
        [10, 8.3],
        [14.6, 8.3],
      ].map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r="1.4" fill={color} />
      ))}
    </Svg>
  )
}

export function MoreIcon({ size = 24, color = colors.ink }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {[5, 12, 19].map((x) => (
        <Circle key={x} cx={x} cy="12" r="1.9" fill={color} />
      ))}
    </Svg>
  )
}

// --- Badges ---

const line = { fill: 'none', stroke: '#fff', strokeLinecap: 'round', strokeLinejoin: 'round' }
const Bang = ({ x, scale = 1 }) => (
  <G transform={`translate(${x} 11.4) scale(${scale})`}>
    <Path d="M0 -5L0 1" {...line} strokeWidth={3} />
    <Circle cx="0" cy="5" r="1.7" fill="#fff" />
  </G>
)
const Query = ({ x, scale = 1 }) => (
  <G transform={`translate(${x} 11.4) scale(${scale})`}>
    <Path d="M-2.8 -2.9A2.9 2.9 0 1 1 1 -0.3C0.2 0.2 0 0.6 0 1.2" {...line} strokeWidth={2.7} />
    <Circle cx="0" cy="5" r="1.7" fill="#fff" />
  </G>
)

const GLYPHS = {
  brilliant: (
    <>
      <Bang x={8.9} scale={0.92} />
      <Bang x={15.1} scale={0.92} />
    </>
  ),
  best: <Path fill="#fff" d="M12 4.7l2 4.3 4.7.6-3.5 3.2.9 4.7-4.1-2.3-4.1 2.3.9-4.7-3.5-3.2 4.7-.6z" />,
  excellent: (
    <Path
      fill="#fff"
      d="M6 10.3h2.6v7H6.6a.6.6 0 0 1-.6-.6zm3.7 7v-7.1l2.5-4.4c.2-.4.6-.5 1-.4.8.3 1.1 1.1.9 1.8l-.6 2.2h3c.9 0 1.6.9 1.3 1.8l-1.3 4.8c-.2.8-1 1.3-1.8 1.3z"
    />
  ),
  good: <Path d="M7 11.8l3.5 3.5 6.6-6.9" {...line} strokeWidth={2.9} />,
  book: (
    <Path
      fill="#fff"
      d="M5.8 6.9c2-.8 4.1-.5 5.6.7v9.1c-1.5-1.1-3.6-1.4-5.6-.6zm12.4 0c-2-.8-4.1-.5-5.6.7v9.1c1.5-1.1 3.6-1.4 5.6-.6z"
    />
  ),
  inaccuracy: (
    <>
      <Query x={8.6} scale={0.88} />
      <Bang x={15.8} scale={0.88} />
    </>
  ),
  mistake: <Query x={12} scale={1.05} />,
  miss: <Path d="M8.2 7.7l7.6 7.6M15.8 7.7l-7.6 7.6" {...line} strokeWidth={3.1} />,
  blunder: (
    <>
      <Query x={8.4} scale={0.86} />
      <Query x={15.6} scale={0.86} />
    </>
  ),
}

export const CategoryIcon = memo(function CategoryIcon({ category, size = 22, ring }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {ring && <Circle cx="12" cy="12" r="12" fill="#fff" />}
      <Circle cx="12" cy="12" r={ring ? 10.3 : 12} fill={CLASSIFICATION_INFO[category].color} />
      <G transform={ring ? 'translate(1.7 2.1) scale(0.86)' : 'translate(0 0.5)'}>{GLYPHS[category]}</G>
    </Svg>
  )
})
