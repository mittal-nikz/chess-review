// The gradient behind the big graph, and helpers for uncovering part of it.
import { memo, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { colors } from '../theme'

// Fills its parent. Android keeps the first drawing of anything sized in
// percent, even after the parent grows, so this measures itself and draws again
// at each new size. The plain colour behind keeps white text readable meanwhile.
export const Gradient = memo(function Gradient({ id, stops }) {
  const [size, setSize] = useState(null)
  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: stops[Math.floor((stops.length - 1) / 2)] }]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout
        setSize({ width: Math.ceil(width), height: Math.ceil(height) })
      }}
    >
      {size && (
        <Svg key={`${size.width} ${size.height}`} width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              {stops.map((color, i) => (
                <Stop key={i} offset={i / (stops.length - 1)} stopColor={color} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={size.width} height={size.height} fill={`url(#${id})`} />
        </Svg>
      )}
    </View>
  )
})

// The line and the light under it, white on the sky. Each one on screen needs
// its own `id`.
export const SkyCurve = memo(function SkyCurve({ id, curve, width, height }) {
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <Stop offset="1" stopColor="#fff" stopOpacity="0.05" />
        </LinearGradient>
      </Defs>
      <Path d={curve.area} fill={`url(#${id})`} />
      <Path d={curve.line} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" />
    </Svg>
  )
})

// Shows its children from the left edge up to `x`, an animated position. Two
// slides that cancel out, so the phone can run it without redrawing.
export function UpTo({ x, width, height, children }) {
  return (
    <Animated.View
      style={[styles.window, { width, height, transform: [{ translateX: Animated.subtract(x, width) }] }]}
    >
      <Animated.View style={{ width, height, transform: [{ translateX: Animated.subtract(width, x) }] }}>
        {children}
      </Animated.View>
    </Animated.View>
  )
}

// The other half: only what comes after `x`.
export function After({ x, width, height, children }) {
  return (
    <Animated.View style={[styles.window, { width, height, transform: [{ translateX: x }] }]}>
      <Animated.View style={{ width, height, transform: [{ translateX: Animated.multiply(x, -1) }] }}>{children}</Animated.View>
    </Animated.View>
  )
}

export const Dot = ({ glow = true, size = 14, color = colors.onSky }) => (
  <View style={[styles.dot, { width: size * 2, height: size * 2, margin: -size }]}>
    {glow && <View style={[styles.glow, { borderRadius: size, backgroundColor: color }]} />}
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
  </View>
)

const styles = StyleSheet.create({
  window: { position: 'absolute', left: 0, top: 0, overflow: 'hidden' },
  dot: { alignItems: 'center', justifyContent: 'center' },
  glow: { ...StyleSheet.absoluteFillObject, opacity: 0.28 },
})
