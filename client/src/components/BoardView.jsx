import { Chessboard } from 'react-chessboard'
import TopBar from './TopBar'
import Avatar from './Avatar'
import EvalBar from './EvalBar'
import MoveCommentary from './MoveCommentary'
import MoveStrip from './MoveStrip'
import { CategoryIcon, FirstIcon, PrevIcon, NextIcon, LastIcon, FlipIcon } from './Icons'
import { formatAccuracy } from '../format'

const DARK_SQUARE = { backgroundColor: '#769556' }
const LIGHT_SQUARE = { backgroundColor: '#ebecd0' }

function PlayerStrip({ player, profile, accuracy }) {
  return (
    <div className="player-strip">
      <Avatar name={player.username} url={profile?.avatar} size={30} />
      <span className="player-strip-name">{player.username}</span>
      <span className="muted">{player.rating}</span>
      <span className="accuracy-pill">{formatAccuracy(accuracy)}</span>
    </div>
  )
}

export default function BoardView({
  game,
  moves,
  ply,
  onSelectPly,
  classifications,
  accuracy,
  orientation,
  onFlip,
  onBack,
  position,
  squareStyles,
  arrows,
  badge,
  onPieceDrop,
  onSquareClick,
  evaluation,
  exploring,
  onBackToGame,
  commentary,
  betterMove,
  showingBetter,
  onShowBetter,
  whiteProfile,
  blackProfile,
}) {
  const players = {
    white: { player: game.white, profile: whiteProfile, accuracy: accuracy.white },
    black: { player: game.black, profile: blackProfile, accuracy: accuracy.black },
  }
  const bottom = orientation
  const top = orientation === 'white' ? 'black' : 'white'
  const atStart = ply === 0 && !exploring
  const atEnd = ply === moves.length && !exploring

  // Draws the grade of the last move on the square it landed on.
  function renderSquare({ square, children }) {
    return (
      <div className="square" style={squareStyles[square]}>
        {children}
        {badge?.square === square && (
          <span className="square-badge">
            <CategoryIcon category={badge.category} size={20} />
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="screen board-screen">
      <TopBar
        title="Review"
        onBack={onBack}
        right={
          <button className="icon-button" onClick={onFlip} aria-label="Flip board">
            <FlipIcon />
          </button>
        }
      />

      <MoveCommentary
        exploring={exploring}
        onBackToGame={onBackToGame}
        move={ply > 0 ? moves[ply - 1] : null}
        category={!exploring && ply > 0 ? classifications[ply - 1]?.category : null}
        text={commentary}
        betterMove={betterMove}
        showingBetter={showingBetter}
        onShowBetter={onShowBetter}
        opening={game.opening}
      />

      <div className="board-area">
        <PlayerStrip {...players[top]} />
        <EvalBar evaluation={evaluation} />
        <Chessboard
          options={{
            id: 'review-board',
            position,
            boardOrientation: orientation,
            allowDragging: true,
            dragActivationDistance: 6,
            animationDurationInMs: 180,
            darkSquareStyle: DARK_SQUARE,
            lightSquareStyle: LIGHT_SQUARE,
            squareRenderer: renderSquare,
            arrows,
            onPieceDrop,
            onSquareClick,
          }}
        />
        <PlayerStrip {...players[bottom]} />
      </div>

      <MoveStrip moves={moves} ply={exploring ? -1 : ply} classifications={classifications} onSelectPly={onSelectPly} />

      <nav className="nav-bar">
        <button onClick={() => onSelectPly(0)} disabled={atStart} aria-label="First move">
          <FirstIcon />
        </button>
        <button onClick={() => onSelectPly(ply - 1)} disabled={atStart} aria-label="Previous move">
          <PrevIcon />
        </button>
        <button onClick={() => onSelectPly(ply + 1)} disabled={atEnd} aria-label="Next move">
          <NextIcon />
        </button>
        <button onClick={() => onSelectPly(moves.length)} disabled={atEnd} aria-label="Last move">
          <LastIcon />
        </button>
      </nav>
    </div>
  )
}
