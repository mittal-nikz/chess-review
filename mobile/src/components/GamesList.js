// Every recent game, by day, with a filter by result.
import { useMemo, useState } from 'react'
import { RefreshControl, SectionList, StyleSheet, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import GameRow from './GameRow'
import Button from './Button'
import Text from './Text'
import { dayLabel } from '../format'
import { useOpenGame, useRefresh, useSummaries } from '../hooks'
import { useGames } from '../state'
import { colors, look } from '../theme'

const FILTERS = [
  ['all', 'All'],
  ['win', 'Wins'],
  ['loss', 'Losses'],
  ['draw', 'Draws'],
]

export default function GamesList() {
  const insets = useSafeAreaInsets()
  const { entries } = useGames()
  const summaries = useSummaries()
  const openGame = useOpenGame()
  const refresh = useRefresh()
  const [filter, setFilter] = useState('all')

  const sections = useMemo(() => {
    const days = []
    for (const entry of entries) {
      if (filter !== 'all' && entry.outcome !== filter) continue
      const title = dayLabel(entry.game.endTime)
      if (days.at(-1)?.title !== title) days.push({ title, data: [] })
      days.at(-1).data.push(entry)
    }
    return days
  }, [entries, filter])

  return (
    <View style={styles.screen}>
      <StatusBar style={look.dark ? 'light' : 'dark'} />
      <View style={styles.chips}>
        {FILTERS.map(([value, label]) => (
          <Button
            key={value}
            look={filter === value ? 'solid' : 'soft'}
            height={40}
            textSize={14.5}
            label={label}
            style={styles.chip}
            onPress={() => setFilter(value)}
          />
        ))}
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(entry) => entry.game.url}
        renderItem={({ item, index }) => <GameRow first={index === 0} entry={item} accuracy={summaries[item.game.url]} onPress={openGame} />}
        renderSectionHeader={({ section }) => <Text style={styles.day}>{section.title}</Text>}
        ListEmptyComponent={<Text style={styles.empty}>No games to show.</Text>}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl
            {...refresh}
            colors={[colors.accent]}
            progressBackgroundColor="#fff"
            tintColor={colors.accent}
          />
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 6 },
  chip: { flex: 1, paddingHorizontal: 6 },
  day: { color: colors.muted, fontSize: 14, marginTop: 18 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 24 },
})
