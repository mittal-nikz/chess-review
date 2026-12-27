// Choose how the app looks. Every card is dressed in its own look.
import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { useFonts } from 'expo-font'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Gelasio_500Medium } from '@expo-google-fonts/gelasio/500Medium'
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium'
import { Piece } from '../src/components/Board'
import Coach from '../src/components/Coach'
import { CheckIcon } from '../src/components/Icons'
import Press from '../src/components/Press'
import { Gradient } from '../src/components/Sky'
import Text from '../src/components/Text'
import TopBar from '../src/components/TopBar'
import { chooseLook } from '../src/chooseLook'
import { LOOKS } from '../src/looks'
import { colors, look } from '../src/theme'

const SQUARE = 38
// A corner of a board, row by row.
const CORNER = [
  ['bK', null, 'bR', null],
  [null, 'bP', null, 'wN'],
  ['wB', null, 'wQ', null],
]

function Sample({ id }) {
  const { colors: paints } = LOOKS[id]
  return (
    <View>
      {CORNER.map((row, y) => (
        <View key={y} style={styles.row}>
          {row.map((type, x) => (
            <View key={x} style={{ width: SQUARE, height: SQUARE, backgroundColor: (x + y) % 2 ? paints.darkSquare : paints.lightSquare }}>
              {type && <Piece type={type} size={SQUARE} of={id} />}
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

function Card({ id, chosen, onPress }) {
  const { name, about, colors: paints, corner, serif } = LOOKS[id]
  const radius = corner ?? 26
  return (
    <Press
      style={[styles.card, { backgroundColor: paints.bg, borderRadius: radius, borderColor: chosen ? colors.accent : paints.line }]}
      onPress={onPress}
      disabled={chosen}
      accessibilityRole="button"
      accessibilityLabel={`${name}${chosen ? ', chosen' : ''}`}
    >
      <View style={styles.top}>
        <Gradient id={`look-${id}`} stops={paints.sky} />
        <Text style={[styles.name, { color: paints.onSky, fontFamily: serif ? 'Gelasio_500Medium' : 'HankenGrotesk_500Medium' }]}>{name}</Text>
        {chosen && (
          <View style={[styles.check, { backgroundColor: paints.onSky }]}>
            <CheckIcon size={18} color={paints.sky[1]} />
          </View>
        )}
      </View>
      <View style={styles.body}>
        <View style={{ borderRadius: Math.min(radius, 12), overflow: 'hidden' }}>
          <Sample id={id} />
        </View>
        <View style={styles.side}>
          <Text style={[styles.about, { color: paints.ink }]}>{about}</Text>
          <View style={[styles.pill, { borderRadius: corner ?? 17, backgroundColor: paints.accent }]}>
            <Text style={[styles.pillText, { color: paints.onAccent }]}>{chosen ? 'Your look' : 'Choose'}</Text>
          </View>
        </View>
      </View>
    </Press>
  )
}

export default function LooksScreen() {
  const insets = useSafeAreaInsets()
  const [changing, setChanging] = useState(false)
  useFonts({ Gelasio_500Medium, HankenGrotesk_500Medium })

  const change = (id) => {
    setChanging(true)
    // A moment for the coach to say so, before the app starts again.
    setTimeout(() => chooseLook(id).catch(() => setChanging(false)), 350)
  }
  return (
    <View style={styles.screen}>
      <StatusBar style={look.dark ? 'light' : 'dark'} />
      <TopBar title="Choose a look" />
      {changing ? (
        <View style={styles.wait}>
          <Coach size={96} mood="happy" />
          <Text style={styles.waitText}>One moment, I’m changing…</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
          {Object.keys(LOOKS).map((id) => (
            <Card key={id} id={id} chosen={id === look.id} onPress={() => change(id)} />
          ))}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  list: { gap: 18, paddingHorizontal: 20, paddingTop: 8 },
  card: { overflow: 'hidden', borderWidth: 2 },
  top: { height: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 },
  name: { fontSize: 23, letterSpacing: -0.4 },
  check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { flexDirection: 'row', gap: 18, padding: 18 },
  row: { flexDirection: 'row' },
  side: { flex: 1, justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  about: { fontSize: 16, lineHeight: 22 },
  pill: { height: 34, paddingHorizontal: 16, justifyContent: 'center' },
  pillText: { fontSize: 14.5, fontWeight: 600 },
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingBottom: 80 },
  waitText: { fontSize: 19 },
})
