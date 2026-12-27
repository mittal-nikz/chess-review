// The pieces of the report: how the game went, and a table comparing the two
// players.
import { memo, useEffect, useRef } from 'react'
import { Animated, StyleSheet, View, useWindowDimensions } from 'react-native'
import Coach from './Coach'
import Flicker, { randomAccuracy, randomRating, useTurn } from './Flicker'
import GameLine, { LINE_HEIGHT } from './GameLine'
import { CategoryIcon } from './Icons'
import { Gradient } from './Sky'
import Text from './Text'
import { CATEGORY_ORDER, CLASSIFICATION_INFO } from '../shared'
import { colors } from '../theme'

// How far the sheet below slides up over the sky.
export const OVERLAP = 28
const WORDS = 80
export const heroHeight = (top) => top + WORDS + LINE_HEIGHT + 8 + OVERLAP

export function Hero({ top, title, subtitle, mood, analysing, ...line }) {
  const { width } = useWindowDimensions()
  return (
    <View style={{ height: heroHeight(top) }}>
      <Gradient id="sky" stops={colors.sky} />
      <View style={[styles.words, { marginTop: top }]}>
        <View style={styles.say}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Coach size={54} mood={mood} beat={`${analysing} ${title}`} />
      </View>
      <GameLine width={width} analysing={analysing} {...line} />
    </View>
  )
}

// --- The table: you on the left edge, them on the right, names in between ---

// Lands with a small spring.
function Count({ value, done, right }) {
  const scale = useRef(new Animated.Value(1)).current
  const was = useRef(done)
  useEffect(() => {
    if (done && !was.current) {
      scale.setValue(1.35)
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 160, useNativeDriver: true }).start()
    }
    was.current = done
  }, [done])
  return (
    <View style={[styles.side, right && styles.right]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text number style={[styles.count, value === 0 && styles.none]}>
          {value}
        </Text>
      </Animated.View>
    </View>
  )
}

function Score({ label, mine, theirs, analysing, turn, random, widest, style: rowStyle }) {
  const number = (value, right) => {
    const style = [styles.score, right && styles.theirScore, analysing && styles.none]
    return (
      <View style={[styles.side, right && styles.right]}>
        {analysing ? (
          <Flicker turn={turn} random={random} widest={widest} style={style} />
        ) : (
          <Text number style={style}>
            {value ?? '–'}
          </Text>
        )}
      </View>
    )
  }
  return (
    <View style={[styles.row, { height: SCORE }, rowStyle]}>
      {number(mine)}
      <Text style={styles.scoreName}>{label}</Text>
      {number(theirs, true)}
    </View>
  )
}

const NAMES = 20
const SCORE = 56

// `space` is the height there is to fill. The rows share it in plain numbers,
// because Android doesn't stretch them inside a scrolling page the way browsers do.
// While `analysing`, the scores flick and the counts wait at zero. Then `landed`
// counts the rows that have filled in.
export const Comparison = memo(function Comparison({ mine, theirs, names, accuracy, ratings, counts, analysing, landed, space }) {
  const turn = useTurn(analysing)
  const scores = { analysing, turn }
  const row = { height: Math.max(34, Math.min(48, Math.floor((space - NAMES - SCORE * 2) / CATEGORY_ORDER.length))) }
  return (
    <View>
      <View style={styles.names}>
        <Text style={styles.nameOf}>{names[0]}</Text>
        <Text style={styles.nameOf}>{names[1]}</Text>
      </View>
      <Score
        label="Accuracy"
        mine={accuracy[mine]?.toFixed(1)}
        theirs={accuracy[theirs]?.toFixed(1)}
        random={randomAccuracy}
        widest="88.8"
        style={styles.first}
        {...scores}
      />
      {CATEGORY_ORDER.map((kind, i) => {
        const done = !analysing && i < landed
        const count = (side) => (done ? counts[side[0]][kind] || 0 : 0)
        return (
          <View key={kind} style={[styles.row, row]}>
            <Count value={count(mine)} done={done} />
            <View style={styles.kind}>
              <CategoryIcon category={kind} size={18} />
              <Text style={styles.kindName}>{CLASSIFICATION_INFO[kind].label}</Text>
            </View>
            <Count value={count(theirs)} done={done} right />
          </View>
        )
      })}
      <Score label="Game rating" mine={ratings[mine]} theirs={ratings[theirs]} random={randomRating} widest="8888" {...scores} />
    </View>
  )
})

const styles = StyleSheet.create({
  words: { height: WORDS, flexDirection: 'row', gap: 12, paddingLeft: 26, paddingRight: 24 },
  say: { flex: 1 },
  title: { color: colors.onSky, fontSize: 40, lineHeight: 48, fontWeight: 300, letterSpacing: -1.1 },
  subtitle: { color: 'rgba(255, 255, 255, 0.86)', fontSize: 15, marginTop: 1 },
  names: { height: NAMES, flexDirection: 'row', justifyContent: 'space-between' },
  nameOf: { color: colors.muted, fontSize: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.hair,
  },
  first: { borderTopWidth: 0 },
  side: { flex: 1, alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  score: { fontSize: 34, lineHeight: 42, fontWeight: 400, letterSpacing: -1 },
  theirScore: { color: colors.muted, textAlign: 'right' },
  scoreName: { fontSize: 15 },
  // A fixed width keeps the icons in one line down the page.
  kind: { width: 112, flexDirection: 'row', alignItems: 'center', gap: 11 },
  kindName: { fontSize: 15 },
  count: { fontSize: 16, fontWeight: 600 },
  none: { color: colors.faint, fontWeight: 400 },
})
