// The lessons of a chapter as a path: two in a row, and a dotted line from one
// to the next.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, G, Line, Path as Shape } from 'react-native-svg'
import { Piece } from './Board'
import Points from './Points'
import Press from './Press'
import Stars from './Stars'
import Text from './Text'
import { colors, round } from '../theme'

const ROW = 152
const TILE = 72
const R = 13

// The circle that shows how far you are with a lesson.
const circleAt = (i, width) => [width * (i % 2 ? 0.62 : 0.38), Math.floor(i / 2) * ROW + TILE / 2]
// A slice of it, for a lesson you've started.
function slice(x, y, share) {
  const r = R - 4
  const angle = 2 * Math.PI * Math.min(0.999, share)
  return `M${x} ${y}V${y - r}A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${x + r * Math.sin(angle)} ${y - r * Math.cos(angle)}Z`
}

function Mark({ x, y, done, share, isNext }) {
  if (done) {
    return (
      <G>
        <Circle cx={x} cy={y} r={R} fill={colors.accent} />
        <Shape d={`M${x - 5} ${y + 0.4}l3.6 3.8 6.8 -7.6`} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </G>
    )
  }
  return (
    <G>
      <Circle cx={x} cy={y} r={R - 1} fill={colors.bg} stroke={isNext || share ? colors.accent : colors.faint} strokeWidth={2} />
      {share > 0 && <Shape d={slice(x, y, share)} fill={colors.accent} />}
      {isNext && !share && <Circle cx={x} cy={y} r={R - 8} fill={colors.accent} />}
    </G>
  )
}

// `states` says for each lesson what's known about it: { stars, share, points }.
export default memo(function Path({ lessons, states, next, width, onOpen }) {
  const height = Math.ceil(lessons.length / 2) * ROW
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        {lessons.slice(1).map((lesson, i) => {
          const [x1, y1] = circleAt(i, width)
          const [x2, y2] = circleAt(i + 1, width)
          const walked = states[i].stars > 0
          return (
            <Line
              key={lesson.id}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={walked ? colors.accent : colors.faint}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeDasharray={[0.1, 7]}
            />
          )
        })}
        {lessons.map((lesson, i) => {
          const [x, y] = circleAt(i, width)
          return <Mark key={lesson.id} x={x} y={y} done={states[i].stars > 0} share={states[i].share} isNext={lesson === next} />
        })}
      </Svg>
      {lessons.map((lesson, i) => {
        const { stars, share, points } = states[i]
        const begun = Boolean(stars || share)
        return (
          <Press
            key={lesson.id}
            style={[styles.lesson, { width: width * 0.44, top: Math.floor(i / 2) * ROW }, i % 2 ? { right: 0 } : { left: 0 }]}
            onPress={() => onOpen(lesson)}
            accessibilityRole="button"
            accessibilityLabel={`${lesson.title}, ${stars ? 'done' : share ? 'started' : 'not started'}`}
          >
            <View style={[styles.tile, begun && styles.begun, lesson === next && styles.next]}>
              <Piece type={`w${lesson.icon.toUpperCase()}`} size={48} />
            </View>
            <Text style={[styles.title, !begun && lesson !== next && styles.quiet]} numberOfLines={2}>
              {lesson.title}
            </Text>
            {points !== null ? <Points count={points} /> : stars > 0 && <Stars count={stars} size={14} />}
          </Press>
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  lesson: { position: 'absolute', alignItems: 'center', gap: 6 },
  tile: { width: TILE, height: TILE, borderRadius: round(23), alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
  begun: { backgroundColor: colors.darkSquare },
  next: { backgroundColor: colors.accent },
  title: { fontSize: 15.5, lineHeight: 20, fontWeight: 500, textAlign: 'center' },
  quiet: { color: colors.muted },
})
