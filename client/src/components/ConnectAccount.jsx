import { useState } from 'react'

export default function ConnectAccount({ onConnect }) {
  const [value, setValue] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const name = value.trim()
    if (name) onConnect(name)
  }

  return (
    <div className="screen welcome">
      <img className="welcome-logo" src={`${import.meta.env.BASE_URL}pwa-192.png`} alt="" />
      <h1>Chess Review</h1>
      <p className="muted">Review as many of your chess.com games as you like.</p>
      <form onSubmit={handleSubmit}>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="chess.com username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <button type="submit" className="button primary" disabled={!value.trim()}>
          Show my games
        </button>
      </form>
      <p className="muted small">No password needed. Only your public games are read.</p>
    </div>
  )
}
