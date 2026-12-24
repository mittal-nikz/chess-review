import GameSummary from './GameSummary'

export default function ReviewPanel({ game, status, progress, total, onStart, accuracy, counts }) {
  if (status === 'done') {
    return <GameSummary game={game} accuracy={accuracy} counts={counts} />
  }

  return (
    <div className="review-panel">
      <div className="review-players">
        <div className="review-player">
          <div className="review-player-name">{game.white.username}</div>
          <div className="subtle">{game.white.rating}</div>
        </div>
        <div className="review-vs subtle">vs</div>
        <div className="review-player">
          <div className="review-player-name">{game.black.username}</div>
          <div className="subtle">{game.black.rating}</div>
        </div>
      </div>

      {status === 'idle' && (
        <button className="analyze-button" onClick={onStart}>
          Start Review
        </button>
      )}
      {status === 'reviewing' && (
        <p className="subtle">
          Reviewing… {progress}/{total}
        </p>
      )}
    </div>
  )
}
