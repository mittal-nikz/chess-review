// How the game went, before stepping through the moves.
import { useCallback, useMemo, useRef, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../src/components/Button'
import { ChevronIcon, RefreshIcon } from '../src/components/Icons'
import Press from '../src/components/Press'
import { Comparison, Hero, OVERLAP, heroHeight } from '../src/components/Report'
import Text from '../src/components/Text'
import TopBar, { BAR_HEIGHT } from '../src/components/TopBar'
import { highlight, turningPoint } from '../src/headline'
import { gameRating } from '../src/rating'
import { useReveal } from '../src/reveal'
import { chancesFor, sideFor } from '../src/shared'
import { useReview, useUser } from '../src/state'
import { colors, round } from '../src/theme'

const TURNED = { win: 'it turned your way here', loss: 'it slipped away here', draw: 'the biggest swing' }
// What the numbers are given while reviewing, so they aren't redrawn for nothing.
const UNKNOWN = { white: null, black: null }
const NO_COUNTS = { w: {}, b: {} }
const NAMES = ['You', 'Them']
const SIDES = ['White', 'Black']
const SHEET_TOP = 20
// The link and the button at the bottom. Only a first guess: the real space is
// measured as soon as the page is laid out.
const FOOTER = 108

export default function ReportScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const frame = useSafeAreaFrame()
  const [page, setPage] = useState(frame.height - insets.bottom - FOOTER)
  const review = useReview()
  const { username } = useUser()
  const { game, status, progress, total } = review
  // Goes up on "Review again", to play the show again.
  const [run, setRun] = useState(0)
  const failed = status === 'error'
  const { bar, analysing, landed, running } = useReveal(`${game?.url} ${run}`, total ? progress / total : 0, failed)

  const act = useRef({})
  act.current = {
    openBoard: (ply) => router.push({ pathname: '/board', params: { ply: String(ply) } }),
    rerun: () => {
      setRun(run + 1)
      review.rerun()
    },
  }
  const openBoard = useCallback((ply) => act.current.openBoard(ply), [])
  const menu = useMemo(() => [{ label: 'Review again', icon: RefreshIcon, onPress: () => act.current.rerun() }], [])

  const side = game ? sideFor(game, username) : null
  const mine = side ?? 'white'
  const theirs = mine === 'white' ? 'black' : 'white'
  const values = useMemo(() => chancesFor(review.evals, mine), [review.evals, mine])
  if (!game) return <Redirect href="/" />

  const { accuracy, counts, moves, classifications } = review
  const ready = status === 'done' && !running
  const outcome = game[mine].result === 'win' ? 'win' : game[theirs].result === 'win' ? 'loss' : 'draw'
  const who = side ? 'You' : 'White'
  const ending = { win: `${who} won`, loss: side ? 'You lost' : 'Black won', draw: 'A draw' }[outcome]
  const turnedAt = analysing ? null : turningPoint(values, outcome)
  const ratings = analysing
    ? UNKNOWN
    : {
        white: gameRating(game.white.rating, accuracy.white),
        black: gameRating(game.black.rating, accuracy.black),
      }
  const describe = (ply) => {
    if (ply < 1) return { move: 'Start' }
    const move = `Move ${Math.ceil(ply / 2)}`
    return { move, note: !moves[ply - 1] ? null : ply === turnedAt ? TURNED[outcome] : moves[ply - 1].san }
  }
  const first = ready ? highlight({ side, moves, classifications }) : null
  const long = Math.ceil(moves.length / 2)
  const top = insets.top + BAR_HEIGHT

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
        onLayout={(e) => setPage(e.nativeEvent.layout.height)}
      >
        <Hero
          top={top}
          title={failed ? 'That didn’t work' : analysing ? 'Reviewing…' : ending}
          subtitle={`against ${game[theirs].username}, in ${long} move${long === 1 ? '' : 's'}`}
          mood={analysing ? 'calm' : failed || outcome === 'loss' ? 'worried' : 'happy'}
          values={values}
          bar={bar}
          analysing={analysing}
          moves={moves}
          spot={turnedAt}
          describe={describe}
          onOpen={openBoard}
        />
        <View style={styles.sheet}>
          {failed ? (
            <>
              <Text style={styles.error}>{review.error}</Text>
              <Button label="Try again" onPress={act.current.rerun} />
            </>
          ) : (
            <Comparison
              mine={mine}
              theirs={theirs}
              names={side ? NAMES : SIDES}
              accuracy={analysing ? UNKNOWN : accuracy}
              ratings={ratings}
              counts={analysing ? NO_COUNTS : counts}
              analysing={analysing}
              landed={landed}
              space={page - heroHeight(top) + OVERLAP - SHEET_TOP}
            />
          )}
        </View>
      </ScrollView>
      {!failed && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.first}>
            {first && (
              <Press style={styles.link} onPress={() => openBoard(first.ply)} hitSlop={8} accessibilityRole="button">
                <Text style={styles.linkText}>{first.label}</Text>
                <ChevronIcon size={16} color={colors.accent} />
              </Press>
            )}
          </View>
          <Button
            label={ready ? 'Walk through the game' : 'One moment…'}
            disabled={!ready}
            onPress={() => openBoard(0)}
          />
        </View>
      )}
      <View style={styles.top}>
        <TopBar light items={menu} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1 },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
  sheet: {
    flexGrow: 1,
    gap: 18,
    marginTop: -OVERLAP,
    paddingTop: SHEET_TOP,
    paddingHorizontal: 26,
    borderTopLeftRadius: round(30),
    borderTopRightRadius: round(30),
    backgroundColor: colors.bg,
  },
  footer: { paddingHorizontal: 26, backgroundColor: colors.bg },
  first: { height: 40, alignItems: 'center', justifyContent: 'center' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  linkText: { color: colors.accent, fontSize: 15, fontWeight: 600 },
  error: { fontSize: 16, lineHeight: 23 },
})
