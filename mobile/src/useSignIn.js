// Typing in a chess.com username, on the first page or to add one more. It's
// looked up first, so a slip of the finger doesn't end up in the list.
import { useEffect, useRef, useState } from 'react'
import { playerExists } from './shared'
import { useUser } from './state'

// With a slow connection, let them in without knowing.
const PATIENCE_MS = 5000

export function useSignIn() {
  const { signIn } = useUser()
  const [value, setText] = useState('')
  const [checking, setChecking] = useState(false)
  const [problem, setProblem] = useState(null)
  const here = useRef(true)
  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
    }
  }, [])

  const name = value.trim()
  const ready = Boolean(name) && !checking
  async function submit() {
    if (!ready) return
    setChecking(true)
    setProblem(null)
    const patience = new Promise((resolve) => setTimeout(() => resolve(true), PATIENCE_MS))
    const exists = await Promise.race([playerExists(name), patience])
    if (!here.current) return
    setChecking(false)
    if (exists) signIn(name)
    else setProblem(`There’s no “${name}” on chess.com. Check the spelling.`)
  }
  const setValue = (text) => {
    setText(text)
    setProblem(null)
  }
  return { value, setValue, ready, checking, problem, submit }
}
