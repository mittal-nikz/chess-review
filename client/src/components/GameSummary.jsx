import { CATEGORY_ORDER, CLASSIFICATION_INFO } from '../classify'

export default function GameSummary({ game, accuracy, counts }) {
  return (
    <div className="game-summary">
      <div className="accuracy-row">
        <div className="accuracy-box">
          <div className="accuracy-value">{accuracy.white ? accuracy.white.toFixed(1) : '–'}</div>
          <div className="subtle">{game.white.username}</div>
        </div>
        <div className="accuracy-box">
          <div className="accuracy-value">{accuracy.black ? accuracy.black.toFixed(1) : '–'}</div>
          <div className="subtle">{game.black.username}</div>
        </div>
      </div>
      <table className="summary-table">
        <thead>
          <tr>
            <th></th>
            <th>{game.white.username}</th>
            <th></th>
            <th>{game.black.username}</th>
          </tr>
        </thead>
        <tbody>
          {CATEGORY_ORDER.map((category) => {
            const info = CLASSIFICATION_INFO[category]
            const whiteCount = counts.w[category] || 0
            const blackCount = counts.b[category] || 0
            return (
              <tr key={category}>
                <td className="category-label">{info.label}</td>
                <td className="category-count">{whiteCount}</td>
                <td>
                  <span className="category-badge" style={{ background: info.color }}>
                    {info.icon}
                  </span>
                </td>
                <td className="category-count">{blackCount}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
