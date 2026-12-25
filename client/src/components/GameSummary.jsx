import { CATEGORY_ORDER, CLASSIFICATION_INFO } from '../classify'
import { CategoryIcon } from './Icons'
import { formatAccuracy } from '../format'

export default function GameSummary({ accuracy, counts }) {
  return (
    <section className="card">
      <div className="accuracy-row">
        <div className="accuracy-value white">{formatAccuracy(accuracy.white)}</div>
        <div className="accuracy-label">Accuracy</div>
        <div className="accuracy-value black">{formatAccuracy(accuracy.black)}</div>
      </div>
      <ul className="category-list">
        {CATEGORY_ORDER.map((category) => {
          const info = CLASSIFICATION_INFO[category]
          const cell = (count) => (
            <span className="category-count" style={count ? { color: info.color } : undefined}>
              {count}
            </span>
          )
          return (
            <li key={category}>
              {cell(counts.w[category] || 0)}
              <span className="category-name">
                <CategoryIcon category={category} />
                {info.label}
              </span>
              {cell(counts.b[category] || 0)}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
