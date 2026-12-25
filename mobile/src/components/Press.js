import { useRef } from 'react'
import { Animated, Pressable } from 'react-native'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

// A button that dips slightly while held.
export default function Press({ style, children, disabled, scale = 0.96, ...props }) {
  const pressed = useRef(new Animated.Value(0)).current
  const animate = (toValue) =>
    Animated.timing(pressed, { toValue, duration: 90, useNativeDriver: true }).start()
  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      onPressIn={() => animate(1)}
      onPressOut={() => animate(0)}
      style={[
        style,
        { transform: [{ scale: pressed.interpolate({ inputRange: [0, 1], outputRange: [1, scale] }) }] },
      ]}
    >
      {children}
    </AnimatedPressable>
  )
}
