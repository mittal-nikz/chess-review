import { BackIcon } from './Icons'

export default function TopBar({ title, onBack, right }) {
  return (
    <header className="topbar">
      <button className="icon-button" onClick={onBack} aria-label="Back">
        <BackIcon />
      </button>
      <h1>{title}</h1>
      <div className="topbar-right">{right}</div>
    </header>
  )
}
