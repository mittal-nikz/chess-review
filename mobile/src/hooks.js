import { useCallback, useState } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import { useGames, useSetGame } from './state'
import { loadSummaries } from './storage'

// Accuracy of reviewed games, reread each time the screen comes back.
export function useSummaries() {
  const [summaries, setSummaries] = useState({})
  useFocusEffect(
    useCallback(() => {
      loadSummaries().then(setSummaries)
    }, [])
  )
  return summaries
}

export function useOpenGame() {
  const router = useRouter()
  const setGame = useSetGame()
  return (game) => {
    setGame(game)
    router.push('/report')
  }
}

// Props for pull-to-refresh.
export function useRefresh() {
  const { reload } = useGames()
  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await reload()
    setRefreshing(false)
  }
  return { refreshing, onRefresh }
}
