import { useUser } from '../src/state'
import Home from '../src/components/Home'
import Welcome from '../src/components/Welcome'

export default function Start() {
  const { username } = useUser()
  if (username === undefined) return null
  return username ? <Home key={username} username={username} /> : <Welcome />
}
