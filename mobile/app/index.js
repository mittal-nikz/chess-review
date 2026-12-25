import { useUser } from '../src/state'
import GamesList from '../src/components/GamesList'
import Welcome from '../src/components/Welcome'

export default function Home() {
  const { username } = useUser()
  if (username === undefined) return null
  return username ? <GamesList key={username} username={username} /> : <Welcome />
}
