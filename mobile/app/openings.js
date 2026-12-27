// Every named opening: browse the families, or search by name or by moves.
// With `?family=` it lists all the names in one family.
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Keyboard, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PrevIcon, RemoveIcon, SearchIcon } from '../src/components/Icons'
import OpeningMark from '../src/components/OpeningMark'
import Press from '../src/components/Press'
import { Gradient } from '../src/components/Sky'
import Text from '../src/components/Text'
import { countNames, familyNamed, findOpenings, FIRST_MOVES, movesIn, movesTo, openingFamilies, prepareSearch, written } from '../src/learn/openings'
import { fontFor } from '../src/fonts'
import { colors, round } from '../src/theme'

const OVERLAP = 26
const FAMILY_HEIGHT = 88

const Family = memo(function Family({ family, onOpen }) {
  const { name, names, first, pieces } = family
  return (
    <Press style={styles.family} onPress={() => onOpen(first)} accessibilityRole="button">
      <OpeningMark pieces={pieces} />
      <View style={styles.fill}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text number style={styles.small} numberOfLines={1}>
          {written(movesTo(first.node))}
        </Text>
      </View>
      {names.length > 1 && (
        <Text number style={styles.small}>
          {names.length} names
        </Text>
      )}
    </Press>
  )
})

// One name. Inside a family there's no need to repeat which one.
const Name = memo(function Name({ opening, inside, onOpen }) {
  const { head, tail, node } = opening
  const short = tail && (inside === head || !inside)
  return (
    <Press style={styles.opening} onPress={() => onOpen(opening)} accessibilityRole="button">
      <View style={styles.fill}>
        {short && !inside && (
          <Text style={styles.small} numberOfLines={1}>
            {head}
          </Text>
        )}
        <Text style={styles.name}>{short ? tail : opening.name}</Text>
        <Text number style={styles.small} numberOfLines={2}>
          {written(movesTo(node))}
        </Text>
      </View>
      <Text number style={styles.small}>
        {movesIn(node.ply)}
      </Text>
    </Press>
  )
})

const Filters = memo(function Filters({ chosen, onChoose }) {
  return (
    <ScrollView horizontal style={styles.still} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.filters}>
      {[[null, 'All'], ...Object.entries(FIRST_MOVES)].map(([move, label]) => {
        const on = move === chosen
        return (
          <Press key={label} style={[styles.filter, on && styles.filterOn]} onPress={() => onChoose(move)} accessibilityRole="button" accessibilityState={{ selected: on }}>
            <Text number style={[styles.filterText, on && { color: colors.onAccent }]}>
              {label}
            </Text>
          </Press>
        )
      })}
    </ScrollView>
  )
})

export default function OpeningsScreen() {
  const params = useLocalSearchParams()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const family = useMemo(() => (params.family ? familyNamed(params.family) : null), [params.family])
  const [query, setQuery] = useState('')
  const [first, setFirst] = useState(null)
  const list = useRef(null)
  // Typing stays quick: the list catches up a moment later.
  const wanted = useDeferredValue(query.trim())
  const browsing = !family && !wanted
  const rows = useMemo(() => (browsing ? openingFamilies(first) : findOpenings(wanted, family)), [browsing, first, wanted, family])

  useEffect(() => {
    const timer = setTimeout(prepareSearch, 600)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false })
  }, [wanted, first])

  const open = useCallback((opening) => {
    Keyboard.dismiss()
    router.push({ pathname: '/opening', params: { line: movesTo(opening.node).join(' ') } })
  }, [])
  const inside = family?.name
  const renderItem = useCallback(
    ({ item }) => (browsing ? <Family family={item} onOpen={open} /> : <Name opening={item} inside={inside} onOpen={open} />),
    [browsing, inside]
  )
  const total = family ? family.names.length : countNames()

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={{ paddingTop: insets.top, paddingBottom: OVERLAP + 18 }}>
        <Gradient id="openingsSky" stops={colors.sky} />
        <View style={styles.bar}>
          <Press style={styles.back} onPress={() => router.back()} hitSlop={6} accessibilityLabel="Back">
            <PrevIcon size={24} color={colors.onSky} />
          </Press>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
            {family ? family.name : 'All openings'}
          </Text>
        </View>
        <View style={styles.search}>
          <SearchIcon size={21} color={colors.muted} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder={family ? `Search ${total} names` : 'Search a name, or moves like e4 c5'}
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search openings"
          />
          {query.length > 0 && (
            <Press style={styles.clear} onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear the search">
              <RemoveIcon size={18} color={colors.muted} />
            </Press>
          )}
        </View>
      </View>
      <View style={styles.sheet}>
        {browsing ? (
          <Filters chosen={first} onChoose={setFirst} />
        ) : (
          <Text number style={styles.count}>
            {rows.length === 1 ? '1 opening' : `${rows.length.toLocaleString('en')} openings`}
          </Text>
        )}
        <FlatList
          ref={list}
          key={browsing ? 'families' : 'names'}
          data={rows}
          keyExtractor={(item) => item.name}
          renderItem={renderItem}
          getItemLayout={browsing ? (_, index) => ({ length: FAMILY_HEIGHT, offset: FAMILY_HEIGHT * index, index }) : undefined}
          initialNumToRender={9}
          maxToRenderPerBatch={8}
          windowSize={7}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}
          ListEmptyComponent={<Text style={styles.empty}>Nothing found. Try part of the name, like “dragon”, or the first moves, like “d4 d5 c4”.</Text>}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 26 },
  back: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: colors.onSky, fontSize: 28, lineHeight: 36, fontWeight: 300, letterSpacing: -0.7, marginLeft: 4 },
  search: {
    height: 52,
    marginTop: 8,
    marginHorizontal: 20,
    paddingLeft: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: round(26),
    backgroundColor: colors.card,
  },
  input: { flex: 1, height: 52, padding: 0, color: colors.ink, fontFamily: fontFor(500), fontSize: 16, outlineStyle: 'none' },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  sheet: {
    flex: 1,
    marginTop: -OVERLAP,
    borderTopLeftRadius: round(30),
    borderTopRightRadius: round(30),
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  still: { height: 64, flexGrow: 0, flexShrink: 0 },
  filters: { gap: 8, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 8 },
  filter: { height: 38, paddingHorizontal: 15, borderRadius: round(19), justifyContent: 'center', backgroundColor: colors.soft },
  filterOn: { backgroundColor: colors.accent },
  filterText: { fontSize: 14.5, fontWeight: 500 },
  count: { color: colors.muted, fontSize: 14, lineHeight: 19, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 6 },
  family: { height: FAMILY_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 16 },
  opening: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.hair },
  name: { fontSize: 17, lineHeight: 23, fontWeight: 500 },
  small: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  empty: { color: colors.muted, fontSize: 15.5, lineHeight: 22, paddingTop: 12 },
})
