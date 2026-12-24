import { useState } from 'react'

export default function ConnectAccount({ onConnect }) {
  const [value, setValue] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const name = value.trim()
    if (name) onConnect(name)
  }

  return (
    <div className="centered-screen">
      <form className="connect-card" onSubmit={handleSubmit}>
        <h1>Chess Review</h1>
        <p className="subtle">
          Enter your chess.com username to pull your games. No password needed
          &mdash; we only read your public game history.
        </p>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="chess.com username"
        />
        <button type="submit">Connect</button>
      </form>
    </div>
  )
}
