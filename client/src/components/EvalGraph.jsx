import { CLASSIFICATION_INFO } from '../classify'
import { evalToWinPercent } from '../winPercent'

const NOTABLE = new Set(['brilliant', 'mistake', 'miss', 'blunder'])
const clamp = (x, low, high) => Math.max(low, Math.min(high, x))

// White's winning chance over the game. Tap anywhere to open that position.
export default function EvalGraph({ analysis, classifications, onSelectPly }) {
  // Positions still being analysed hold the previous value.
  const values = []
  for (const evaluation of analysis) {
    values.push(evaluation ? evalToWinPercent(evaluation) : (values.at(-1) ?? 50))
  }
  const steps = values.length - 1
  const x = (i) => (steps ? (i / steps) * 100 : 0)
  const line = values.map((value, i) => `L${x(i)},${100 - value}`).join(' ')

  function handleClick(e) {
    const box = e.currentTarget.getBoundingClientRect()
    onSelectPly(clamp(Math.round(((e.clientX - box.left) / box.width) * steps), 0, steps))
  }

  return (
    <button className="graph" onClick={handleClick} aria-label="Advantage during the game">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="graph-area" d={`M0,100 ${line} L100,100 Z`} />
        <line className="graph-mid" x1="0" y1="50" x2="100" y2="50" vectorEffect="non-scaling-stroke" />
      </svg>
      {classifications.map((c, i) =>
        c && NOTABLE.has(c.category) ? (
          <span
            key={i}
            className="graph-dot"
            style={{
              left: `${x(i + 1)}%`,
              top: `${clamp(100 - values[i + 1], 7, 93)}%`,
              background: CLASSIFICATION_INFO[c.category].color,
            }}
          />
        ) : null
      )}
    </button>
  )
}
