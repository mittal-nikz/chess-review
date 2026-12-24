import { CLASSIFICATION_INFO } from '../classify'

export default function MoveCommentary({ text, category }) {
  if (!text) return null
  const info = category ? CLASSIFICATION_INFO[category] : null

  return (
    <div className="move-commentary">
      {info && (
        <span className="category-badge" style={{ background: info.color }}>
          {info.icon}
        </span>
      )}
      <p>{text}</p>
    </div>
  )
}
