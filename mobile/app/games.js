import { Redirect } from 'expo-router'
import GamesList from '../src/components/GamesList'
import { useUser } from '../src/state'

export default function GamesScreen() {
  const { username } = useUser()
  return username ? <GamesList /> : <Redirect href="/" />
}
