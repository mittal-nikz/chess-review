// A still picture of a position, much lighter than the real board.
import { memo, useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { Piece, placement } from './Board'
import { colors, round } from '../theme'

export const DARK_SQUARES = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)])
  .filter(([x, y]) => (x + y) % 2)
  .map(([x, y]) => `M${x} ${y}h1v1h-1z`)
  .join('')

export default memo(function MiniBoard({ fen, marks = {}, side = 'w', size }) {
  const pieces = useMemo(() => Object.entries(placement(fen)), [fen])
  const square = size / 8
  const at = (name) => {
    const [x, y] = [name.charCodeAt(0) - 97, 8 - Number(name[1])]
    return side === 'w' ? [x, y] : [7 - x, 7 - y]
  }
  return (
    <View style={[styles.board, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 8 8">
        <Path d={DARK_SQUARES} fill={colors.darkSquare} />
        {Object.entries(marks).map(([name, color]) => {
          const [x, y] = at(name)
          return <Rect key={name} x={x} y={y} width={1} height={1} fill={color} />
        })}
      </Svg>
      {pieces.map(([name, type]) => {
        const [x, y] = at(name)
        return (
          <View key={name} style={{ position: 'absolute', left: x * square, top: y * square }}>
            <Piece type={type} size={square} />
          </View>
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  board: { borderRadius: round(14), overflow: 'hidden', backgroundColor: colors.lightSquare },
})
