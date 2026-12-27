// A small picture of an opening: the board with only the pieces that have moved.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Piece } from './Board'
import { DARK_SQUARES } from './MiniBoard'
import { colors, round } from '../theme'

// Openings happen in the middle of the board, so only that part is shown, four
// ranks and files at least.
function frame(pieces) {
  const files = pieces.map((piece) => piece.charCodeAt(1) - 97)
  const ranks = pieces.map((piece) => 8 - Number(piece[2]))
  const span = Math.max(4, Math.max(...files) - Math.min(...files) + 1, Math.max(...ranks) - Math.min(...ranks) + 1)
  const start = (list) => Math.max(0, Math.min(8 - span, Math.round((Math.min(...list) + Math.max(...list) + 1 - span) / 2)))
  return { span, left: start(files), top: start(ranks) }
}

export default memo(function OpeningMark({ pieces, size = 64 }) {
  const { span, left, top } = frame(pieces)
  const square = size / span
  return (
    <View style={[styles.mark, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`${left} ${top} ${span} ${span}`}>
        <Path d={DARK_SQUARES} fill={colors.darkSquare} />
      </Svg>
      {pieces.map((piece) => {
        const type = `${piece[0] === piece[0].toUpperCase() ? 'w' : 'b'}${piece[0].toUpperCase()}`
        return (
          <View
            key={piece}
            style={{ position: 'absolute', left: (piece.charCodeAt(1) - 97 - left) * square, top: (8 - Number(piece[2]) - top) * square }}
          >
            <Piece type={type} size={square} />
          </View>
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  mark: { borderRadius: round(14), overflow: 'hidden', backgroundColor: colors.lightSquare },
})
