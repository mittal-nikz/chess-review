import { useEffect, useRef } from 'react'
import { CLASSIFICATION_INFO } from '../classify'

// The game's moves on one swipeable line, keeping the current one centred.
export default function MoveStrip({ moves, ply, classifications, onSelectPly }) {
  const strip = useRef(null)

  useEffect(() => {
    // While trying your own moves (ply -1), stay where you were.
    if (ply < 0) return
    const box = strip.current
    const active = box.querySelector('[aria-current]')
    const left = active ? active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2 : 0
    box.scrollTo({ left })
  }, [ply])

  return (
    <div className="move-strip" ref={strip}>
      {moves.map((move, i) => {
        const info = classifications[i] && CLASSIFICATION_INFO[classifications[i].category]
        return (
          <span key={i} className="move-item">
            {move.color === 'w' && <span className="move-number">{Math.floor(i / 2) + 1}.</span>}
            <button
              className="move"
              aria-current={ply === i + 1 || undefined}
              onClick={() => onSelectPly(i + 1)}
            >
              {move.san}
              {info?.tag && <span style={{ color: info.color }}>{info.tag}</span>}
            </button>
          </span>
        )
      })}
    </div>
  )
}
