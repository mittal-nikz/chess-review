// The engine's best moves above the board: one line for each, with its score
// and how the game could go on.
import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import { Balance } from './BoardParts'
import { Piece } from './Board'
import { EyeIcon, EyeOffIcon } from './Icons'
import Press from './Press'
import Text from './Text'
import { formatScore } from '../format'
import { colors, look, round } from '../theme'
import { CHOICES } from '../useLines'
import { readLine } from '../variation'

export const LINES_BAR = 34
const GAP = 4
// Five lines sit a little closer together than three.
const rowHeight = (count) => (count > 3 ? 28 : 34)
export const linesHeight = (count) => rowHeight(count) * count + GAP

const EYE = 36
const NUMBER = 32
const SCORE = 50
// More than fit in one row; the ones that don't are left out.
const MOST = 9

// Who's better, how many lines there are, and the eye that shows or hides them.
export const LinesBar = memo(function LinesBar({ evaluation, chance, width, shown, count, onToggle, onCount }) {
  const Eye = shown ? EyeIcon : EyeOffIcon
  return (
    <View style={[styles.bar, { width }]}>
      <Balance evaluation={evaluation} chance={chance} bare={shown} width={width - EYE - (shown ? NUMBER * CHOICES.length : 0)} />
      {shown &&
        CHOICES.map((choice) => (
          <Press
            key={choice}
            style={[styles.number, choice === count && styles.numberOn]}
            onPress={() => onCount(choice)}
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityRole="button"
            accessibilityState={{ selected: choice === count }}
            accessibilityLabel={`Show ${choice} lines`}
          >
            <Text number style={[styles.numberText, choice === count && { color: colors.ink }]}>
              {choice}
            </Text>
          </Press>
        ))}
      <Press style={styles.eye} onPress={onToggle} hitSlop={{ top: 8, bottom: 8 }} accessibilityRole="button" accessibilityLabel={shown ? 'Hide the best moves' : 'Show the best moves'}>
        <Eye size={21} color={colors.muted} />
      </Press>
    </View>
  )
})

const Move = memo(function Move({ san, color, number, first }) {
  const piece = /^[KQRBN]/.test(san) ? san[0] : null
  return (
    <View style={styles.move}>
      {(color === 'w' || first) && (
        <Text number style={styles.count}>
          {number}
          {color === 'w' ? '.' : '…'}
        </Text>
      )}
      {/* On a dark page, black pieces would hardly show. */}
      {piece && <Piece type={(look.dark ? 'w' : color) + piece} size={19} />}
      <Text style={[styles.san, first && styles.first]}>{piece ? san.slice(1) : san}</Text>
    </View>
  )
})

const Row = memo(function Row({ line, fen, best, height, onPlay }) {
  const moves = readLine(fen, line.pv, MOST)
  return (
    <Press
      scale={0.985}
      style={[styles.row, { height }, !best && styles.hair]}
      onPress={() => onPlay(line.bestMove)}
      accessibilityRole="button"
      accessibilityLabel={`${moves[0]?.san}, ${formatScore(line)}`}
    >
      <View style={[styles.score, best && { backgroundColor: colors.accent }]}>
        <Text number style={[styles.scoreText, best && { color: colors.onAccent }]}>
          {formatScore(line)}
        </Text>
      </View>
      {/* Moves that don't fit wrap out of sight, so none is cut in half. */}
      <View style={[styles.moves, { height: height - 2 }]}>
        {moves.map((move, i) => (
          <View key={i} style={{ height: height - 2, justifyContent: 'center' }}>
            <Move {...move} first={i === 0} />
          </View>
        ))}
      </View>
    </Press>
  )
})

// `lines` belong to `fen`. Until they arrive, their places stay empty.
export const Lines = memo(function Lines({ fen, lines, over, count, width, onPlay }) {
  const height = rowHeight(count)
  return (
    <View style={{ width, height: linesHeight(count) }}>
      {over ? (
        <Text style={styles.over}>{over.winner ? `Checkmate. ${over.winner === 'w' ? 'White' : 'Black'} has won.` : 'Stalemate. The game is a draw.'}</Text>
      ) : (
        Array.from({ length: count }, (_, i) =>
          lines[i] ? (
            <Row key={i} line={lines[i]} fen={fen} best={i === 0} height={height} onPlay={onPlay} />
          ) : (
            <View key={i} style={[styles.row, { height }, i > 0 && styles.hair]}>
              {!lines.length && <View style={styles.score} />}
            </View>
          )
        )
      )}
    </View>
  )
})

const styles = StyleSheet.create({
  bar: { height: LINES_BAR, flexDirection: 'row', alignItems: 'center' },
  eye: { width: EYE, height: LINES_BAR, alignItems: 'flex-end', justifyContent: 'center' },
  number: { width: NUMBER, height: 26, borderRadius: round(13), alignItems: 'center', justifyContent: 'center' },
  numberOn: { backgroundColor: colors.soft },
  numberText: { color: colors.muted, fontSize: 14.5, fontWeight: 600 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hair: { borderTopWidth: 1, borderTopColor: colors.hair },
  score: { width: SCORE, height: 24, borderRadius: round(9), alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft },
  scoreText: { fontSize: 13.5, fontWeight: 600 },
  moves: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  move: { flexDirection: 'row', alignItems: 'center', marginRight: 9 },
  count: { color: colors.muted, fontSize: 14, marginRight: 4 },
  san: { fontSize: 14.5, fontWeight: 500 },
  first: { fontWeight: 600 },
  over: { color: colors.muted, fontSize: 15, lineHeight: 21, marginTop: 8 },
})
