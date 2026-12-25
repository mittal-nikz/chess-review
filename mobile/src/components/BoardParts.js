// Everything around the board: coach card, players, eval bar, moves, controls.
import { useEffect, useRef } from 'react'
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native'
import Avatar from './Avatar'
import Press from './Press'
import { CategoryIcon, FirstIcon, LastIcon, NextIcon, PrevIcon } from './Icons'
import { CLASSIFICATION_INFO, evalToWinPercent } from '../shared'
import { formatAccuracy, formatScore } from '../format'
import { colors } from '../theme'

const TITLES = {
  brilliant: 'Brilliant',
  best: 'Best move',
  excellent: 'Excellent',
  good: 'Good',
  book: 'Book move',
  inaccuracy: 'Inaccuracy',
  mistake: 'Mistake',
  miss: 'Missed win',
  blunder: 'Blunder',
}
const IMPERFECT = new Set(['inaccuracy', 'mistake', 'miss', 'blunder'])

function Coach({ icon, title, text, action, onAction }) {
  return (
    <View style={styles.coach}>
      {icon && <CategoryIcon category={icon} size={34} />}
      <View style={styles.coachBody}>
        <Text style={styles.coachTitle} maxFontSizeMultiplier={1.1}>
          {title}
        </Text>
        {text ? (
          <Text style={styles.coachText} numberOfLines={3} maxFontSizeMultiplier={1.1}>
            {text}
          </Text>
        ) : null}
        {action && (
          <Press onPress={onAction} hitSlop={8}>
            <Text style={styles.coachAction} maxFontSizeMultiplier={1.1}>
              {action}
            </Text>
          </Press>
        )}
      </View>
    </View>
  )
}

export function CoachCard({
  exploring,
  move,
  category,
  text,
  betterMove,
  showingBetter,
  opening,
  onBackToGame,
  onShowBetter,
}) {
  if (exploring) {
    return (
      <Coach
        title="Trying your own moves"
        text="The bar and arrow follow this new line."
        action="Back to the game"
        onAction={onBackToGame}
      />
    )
  }
  if (!move) return <Coach title="Start of the game" text={opening || 'Use the arrows to step through the moves.'} />
  if (showingBetter) {
    return (
      <Coach
        icon="best"
        title={`${betterMove} was better`}
        text={`The arrow shows it, instead of ${move.san}.`}
        action={`Back to ${move.san}`}
        onAction={() => onShowBetter(false)}
      />
    )
  }
  return (
    <Coach
      icon={category}
      title={`${move.san} · ${category ? TITLES[category] : 'Analysing…'}`}
      text={text}
      action={IMPERFECT.has(category) && betterMove ? 'Show the better move' : null}
      onAction={() => onShowBetter(true)}
    />
  )
}

export function PlayerStrip({ player, avatar, accuracy }) {
  return (
    <View style={styles.strip}>
      <Avatar name={player.username} url={avatar} size={30} radius={8} />
      <Text style={styles.stripName} numberOfLines={1}>
        {player.username}
      </Text>
      <Text style={styles.muted}>{player.rating}</Text>
      <Text style={styles.pill}>{formatAccuracy(accuracy)}</Text>
    </View>
  )
}

export function EvalBar({ evaluation }) {
  const white = evaluation ? evalToWinPercent(evaluation) : 50
  const width = useRef(new Animated.Value(white)).current
  useEffect(() => {
    Animated.timing(width, { toValue: white, duration: 250, useNativeDriver: false }).start()
  }, [white])
  return (
    <View style={styles.evalBar}>
      <Animated.View
        style={[styles.evalFill, { width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]}
      />
      <Text style={[styles.evalScore, white >= 50 ? styles.evalOnWhite : styles.evalOnBlack]}>
        {formatScore(evaluation)}
      </Text>
    </View>
  )
}

export function MoveStrip({ moves, ply, classifications, onSelectPly }) {
  const scroll = useRef(null)
  const offsets = useRef([])
  const widths = useRef({ box: 0 })

  const centre = () => {
    // While trying your own moves (ply -1), stay where you were.
    if (ply < 0) return
    const item = ply > 0 ? offsets.current[ply - 1] : null
    const x = item ? item.x - (widths.current.box - item.width) / 2 : 0
    scroll.current?.scrollTo({ x: Math.max(0, x), animated: true })
  }
  useEffect(centre, [ply])

  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.moveStrip}
      contentContainerStyle={styles.moveContent}
      onLayout={(e) => {
        widths.current.box = e.nativeEvent.layout.width
        centre()
      }}
    >
      {moves.map((move, i) => {
        const info = classifications[i] && CLASSIFICATION_INFO[classifications[i].category]
        const active = ply === i + 1
        return (
          <View
            key={i}
            style={styles.moveItem}
            onLayout={(e) => {
              offsets.current[i] = e.nativeEvent.layout
              if (active) centre()
            }}
          >
            {move.color === 'w' && <Text style={styles.moveNumber}>{Math.floor(i / 2) + 1}.</Text>}
            <Press onPress={() => onSelectPly(i + 1)} style={[styles.move, active && styles.moveActive]}>
              <Text style={styles.moveText}>
                {move.san}
                {info?.tag ? <Text style={{ color: info.color, fontSize: 12 }}> {info.tag}</Text> : null}
              </Text>
            </Press>
          </View>
        )
      })}
    </ScrollView>
  )
}

export function NavBar({ ply, total, exploring, onSelectPly, bottom }) {
  const atStart = ply === 0 && !exploring
  const atEnd = ply === total && !exploring
  const button = (label, Icon, target, disabled, size) => (
    <Press
      style={styles.navButton}
      onPress={() => onSelectPly(target)}
      disabled={disabled}
      accessibilityLabel={label}
    >
      <Icon size={size} color={disabled ? colors.faint : colors.text} />
    </Press>
  )
  return (
    <View style={[styles.navBar, { paddingBottom: bottom + 12 }]}>
      {button('First move', FirstIcon, 0, atStart, 24)}
      {button('Previous move', PrevIcon, ply - 1, atStart, 30)}
      {button('Next move', NextIcon, ply + 1, atEnd, 30)}
      {button('Last move', LastIcon, total, atEnd, 24)}
    </View>
  )
}

const styles = StyleSheet.create({
  // A fixed height, so the board doesn't move as the text changes. It fits
  // three lines of text and a button.
  coach: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 120,
    overflow: 'hidden',
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.paper,
  },
  coachBody: { flex: 1 },
  coachTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  coachText: { color: colors.inkMuted, fontSize: 13.5, lineHeight: 18 },
  coachAction: { color: '#3d7a1f', fontSize: 14, fontWeight: '800', paddingTop: 5 },
  strip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 5 },
  stripName: { flexShrink: 1, color: colors.text, fontWeight: '700', fontSize: 14 },
  muted: { color: colors.muted, fontSize: 13 },
  pill: {
    marginLeft: 'auto',
    overflow: 'hidden',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: colors.surface2,
    color: colors.text,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  evalBar: { height: 18, backgroundColor: colors.graphBack, justifyContent: 'center' },
  evalFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.white },
  evalScore: { position: 'absolute', fontSize: 11, fontWeight: '800', paddingHorizontal: 8 },
  evalOnWhite: { left: 0, color: '#16181b' },
  evalOnBlack: { right: 0, color: '#fff' },
  moveStrip: { flexGrow: 0, marginTop: 6 },
  moveContent: { paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center' },
  moveItem: { flexDirection: 'row', alignItems: 'center' },
  moveNumber: { color: colors.muted, fontSize: 13, marginLeft: 8 },
  move: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8 },
  moveActive: { backgroundColor: colors.surface2, borderBottomWidth: 2, borderBottomColor: colors.accent },
  moveText: { color: colors.text, fontWeight: '700', fontSize: 15 },
  navBar: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 8, marginTop: 'auto' },
  navButton: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
