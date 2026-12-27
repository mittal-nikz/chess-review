// Random numbers that flick past while the real one is worked out. They're all
// there from the start, one on top of the other, and only one is shown at a
// time. The phone does the switching itself, so it stays even when the app is
// busy reviewing.
import { memo, useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import Text from './Text'

const FLICKS = 16
const EVERY_MS = 90
// Browsers have no native driver, and asking for it there stops loops repeating.
const NATIVE = Platform.OS !== 'web'

// One rhythm, shared by every number on the page.
export function useTurn(on) {
  const turn = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!on) return undefined
    turn.setValue(0)
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: FLICKS, duration: FLICKS * EVERY_MS, easing: Easing.linear, useNativeDriver: NATIVE })
    )
    loop.start()
    return () => loop.stop()
  }, [on])
  return turn
}

export const randomAccuracy = () => (Math.random() * 99.9).toFixed(1)
export const randomRating = () => String(800 + Math.floor(Math.random() * 2800))

// `widest` holds the space, so nothing moves when the real number arrives.
export default memo(function Flicker({ turn, random, widest, style }) {
  const [numbers] = useState(() => Array.from({ length: FLICKS }, () => random()))
  return (
    <View accessible accessibilityLabel="Reviewing">
      <Text number style={[style, styles.space]}>
        {widest}
      </Text>
      {numbers.map((number, i) => {
        // The last one holds until the loop starts again, so there's never a gap.
        const until = i === FLICKS - 1 ? [FLICKS, FLICKS + 1] : [i + 0.99, i + 1]
        const opacity = turn.interpolate({
          inputRange: [i - 0.01, i, ...until],
          outputRange: [0, 1, 1, 0],
          extrapolate: 'clamp',
        })
        return (
          <Animated.View key={i} style={[StyleSheet.absoluteFill, { opacity }]}>
            <Text number style={style}>
              {number}
            </Text>
          </Animated.View>
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({ space: { opacity: 0 } })
