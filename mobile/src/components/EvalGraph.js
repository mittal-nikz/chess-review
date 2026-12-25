import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Circle, Line, Path } from 'react-native-svg'
import { CLASSIFICATION_INFO, evalToWinPercent } from '../shared'
import { colors } from '../theme'

const HEIGHT = 92
const NOTABLE = new Set(['brilliant', 'mistake', 'miss', 'blunder'])
const clamp = (x, low, high) => Math.max(low, Math.min(high, x))

// White's winning chance over the game. Tap to open that position.
export default function EvalGraph({ evals, classifications, onSelectPly }) {
  const [width, setWidth] = useState(0)
  // Positions still being analysed hold the previous value.
  const values = []
  for (const evaluation of evals) {
    values.push(evaluation ? evalToWinPercent(evaluation) : (values.at(-1) ?? 50))
  }
  const steps = Math.max(1, values.length - 1)
  const x = (i) => (i / steps) * width
  const y = (value) => HEIGHT - (value / 100) * HEIGHT
  const line = values.map((value, i) => `L${x(i)},${y(value)}`).join(' ')

  return (
    <Pressable
      style={styles.box}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onPress={(e) => {
        // Browsers call it offsetX.
        const at = e.nativeEvent.locationX ?? e.nativeEvent.offsetX
        onSelectPly(clamp(Math.round((at / width) * steps), 0, steps))
      }}
      accessibilityLabel="Advantage during the game"
    >
      {width > 0 && values.length > 0 && (
        // Lets the tap land on the box itself, so its position is measured from there.
        <View pointerEvents="none">
          <Svg width={width} height={HEIGHT}>
            <Path d={`M0,${HEIGHT} ${line} L${width},${HEIGHT} Z`} fill={colors.white} />
            <Line x1={0} y1={HEIGHT / 2} x2={width} y2={HEIGHT / 2} stroke="rgba(126,134,145,0.75)" />
            {classifications.map((c, i) =>
              c && NOTABLE.has(c.category) ? (
                <Circle
                  key={i}
                  cx={x(i + 1)}
                  cy={clamp(y(values[i + 1]), 7, HEIGHT - 7)}
                  r={5}
                  fill={CLASSIFICATION_INFO[c.category].color}
                  stroke="#fff"
                  strokeWidth={2}
                />
              ) : null
            )}
          </Svg>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  box: { height: HEIGHT, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.graphBack },
})
