import { useEffect, useMemo, useRef, useState } from 'react'
import { Chessboard } from 'react-chessboard'
import { sideFor } from '../chessResult'
import { parseMoves, fenAtPly, applyMoves, sanForUci, terminalEval } from '../pgnUtil'
import { Engine } from '../engine'
import { reviewPositions } from '../review'
import { CLASSIFICATION_INFO, classifyMove } from '../classify'
import { moveScore, gameAccuracy } from '../accuracy'
import { explainMove } from '../explain'
import { loadCachedAnalysis, saveCachedAnalysis } from '../storage'
import { getPlayerProfile } from '../chesscomApi'
import EvalBar from './EvalBar'
import MoveCommentary from './MoveCommentary'
import ReviewPanel from './ReviewPanel'

const DEFAULT_LAST_MOVE_STYLE = { backgroundColor: 'rgba(255, 215, 0, 0.35)' }
const MOVETIME_MS = 800
const BEST_MOVE_ARROW_COLOR = 'rgba(129, 182, 76, 0.9)'

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function MoveButton({ san, active, onClick, classification }) {
  const info = classification ? CLASSIFICATION_INFO[classification.category] : null
  return (
    <button className={active ? 'move active' : 'move'} onClick={onClick}>
      {san}
      {info?.tag && (
        <span className="move-tag" style={{ color: active ? 'inherit' : info.color }}>
          {info.tag}
        </span>
      )}
    </button>
  )
}

export default function GameDetail({ game, username, onBack }) {
  const moves = useMemo(() => parseMoves(game.pgn), [game.pgn])
  const totalPlies = moves.length

  const [ply, setPly] = useState(totalPlies)
  const [analysis, setAnalysis] = useState(() => Array(totalPlies + 1).fill(null))
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [reviewError, setReviewError] = useState(null)
  const [reviewMode, setReviewMode] = useState(false)
  const [explorePath, setExplorePath] = useState([])
  const [liveEval, setLiveEval] = useState(null)
  const [whiteProfile, setWhiteProfile] = useState(null)
  const [blackProfile, setBlackProfile] = useState(null)

  const reviewRef = useRef(null)
  const liveEngineRef = useRef(null)
  const runIdRef = useRef(0)

  // Engines are only started when needed; stop whatever is running on leaving.
  useEffect(
    () => () => {
      reviewRef.current?.cancel()
      liveEngineRef.current?.terminate()
      liveEngineRef.current = null
    },
    []
  )

  // Reset per-game state whenever a different game is opened, picking up a
  // cached review if one exists, or starting one immediately if not -
  // review starts as soon as the game opens, no extra click needed.
  useEffect(() => {
    runIdRef.current += 1
    reviewRef.current?.cancel()
    setExplorePath([])
    setPly(totalPlies)
    setReviewError(null)
    setReviewMode(false)

    const cached = loadCachedAnalysis(game.url, totalPlies + 1)
    if (cached) {
      // Finished positions come from the rules, which also repairs reviews
      // that were cached before they were handled.
      setAnalysis(cached.map((entry, p) => terminalEval(fenAtPly(moves, p)) ?? entry))
      setProgress(totalPlies + 1)
      setAnalyzing(false)
    } else {
      setAnalysis(Array(totalPlies + 1).fill(null))
      setProgress(0)
      startAnalysis()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.url, totalPlies])

  useEffect(() => {
    let cancelled = false
    setWhiteProfile(null)
    setBlackProfile(null)
    getPlayerProfile(game.white.username).then((p) => !cancelled && setWhiteProfile(p))
    getPlayerProfile(game.black.username).then((p) => !cancelled && setBlackProfile(p))
    return () => {
      cancelled = true
    }
  }, [game.white.username, game.black.username])

  const side = sideFor(game, username)
  const orientation = side === 'black' ? 'black' : 'white'

  function clamp(n) {
    return Math.max(0, Math.min(totalPlies, n))
  }

  function goToPly(p) {
    setExplorePath([])
    setPly(clamp(p))
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'ArrowLeft') goToPly(ply - 1)
      else if (e.key === 'ArrowRight') goToPly(ply + 1)
      else if (e.key === 'Home') goToPly(0)
      else if (e.key === 'End') goToPly(totalPlies)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [ply, totalPlies])

  async function startAnalysis() {
    reviewRef.current?.cancel()
    const runId = ++runIdRef.current
    setAnalyzing(true)
    setReviewError(null)
    setProgress(0)
    // Start from blank so a re-run doesn't mix old and new results. The saved
    // review is only replaced once the new one finishes.
    setAnalysis(Array(totalPlies + 1).fill(null))

    const fens = Array.from({ length: totalPlies + 1 }, (_, p) => fenAtPly(moves, p))
    const review = reviewPositions(fens, (p, result) => {
      setAnalysis((prev) => {
        const next = prev.slice()
        next[p] = result
        return next
      })
      setProgress((n) => n + 1)
    })
    reviewRef.current = review

    try {
      const results = await review.done
      if (!results || runIdRef.current !== runId) return
      setAnalyzing(false)
      saveCachedAnalysis(game.url, results)
    } catch (err) {
      if (runIdRef.current !== runId) return
      setAnalyzing(false)
      setReviewError(err.message || 'Review failed unexpectedly.')
    }
  }

  const classifications = useMemo(
    () =>
      moves.map((move, i) =>
        classifyMove({ move, ply: i + 1, evalBefore: analysis[i], evalAfter: analysis[i + 1] })
      ),
    [moves, analysis]
  )

  const reviewStatus = reviewError
    ? 'error'
    : progress === totalPlies + 1
      ? 'done'
      : analyzing
        ? 'reviewing'
        : 'idle'

  const { accuracy, counts } = useMemo(() => {
    const scores = { w: [], b: [] }
    const categoryCounts = { w: {}, b: {} }
    classifications.forEach((c, i) => {
      if (!c) return
      const color = moves[i].color
      scores[color].push(moveScore(color, analysis[i], analysis[i + 1]))
      categoryCounts[color][c.category] = (categoryCounts[color][c.category] || 0) + 1
    })
    return {
      accuracy: { white: gameAccuracy(scores.w), black: gameAccuracy(scores.b) },
      counts: categoryCounts,
    }
  }, [classifications, moves, analysis])

  const mainLineFen = ply === 0 ? moves[0]?.before ?? fenAtPly(moves, 0) : moves[ply - 1].after
  const exploring = explorePath.length > 0

  const exploreChess = useMemo(() => {
    if (!exploring) return null
    return applyMoves(mainLineFen, explorePath)
  }, [exploring, mainLineFen, explorePath])

  // Evaluate ad-hoc explored positions on a separate engine instance so they
  // never queue behind (or block) the full-game batch review.
  useEffect(() => {
    if (!exploring) {
      setLiveEval(null)
      return
    }
    let cancelled = false
    liveEngineRef.current ??= new Engine()
    liveEngineRef.current
      .evaluate(exploreChess.fen(), { movetime: MOVETIME_MS })
      .then((result) => {
        if (!cancelled) setLiveEval(result)
      })
      .catch(() => {
        // Drop a broken engine; the next move starts a new one.
        liveEngineRef.current?.terminate()
        liveEngineRef.current = null
      })
    return () => {
      cancelled = true
    }
  }, [exploring, exploreChess])

  function handlePieceDrop({ sourceSquare, targetSquare }) {
    const baseFen = exploring ? exploreChess.fen() : mainLineFen
    const chess = applyMoves(baseFen, [])
    let result
    try {
      result = chess.move({ from: sourceSquare, to: targetSquare, promotion: 'q' })
    } catch {
      return false
    }
    if (!result) return false
    setExplorePath((prev) => [...prev, { from: sourceSquare, to: targetSquare, promotion: 'q' }])
    return true
  }

  const displayFen = exploring ? exploreChess.fen() : mainLineFen
  const mainLineLastMove = ply > 0 ? moves[ply - 1] : null
  const exploreLastMove = exploring ? explorePath[explorePath.length - 1] : null
  const lastMoveClassification = !exploring && ply > 0 ? classifications[ply - 1] : null
  const currentEval = exploring ? liveEval : analysis[ply]

  const lastMoveStyle = lastMoveClassification
    ? { backgroundColor: hexToRgba(CLASSIFICATION_INFO[lastMoveClassification.category].color, 0.45) }
    : DEFAULT_LAST_MOVE_STYLE

  let squareStyles = {}
  if (exploring && exploreLastMove) {
    squareStyles = {
      [exploreLastMove.from]: DEFAULT_LAST_MOVE_STYLE,
      [exploreLastMove.to]: DEFAULT_LAST_MOVE_STYLE,
    }
  } else if (!exploring && mainLineLastMove) {
    squareStyles = {
      [mainLineLastMove.from]: lastMoveStyle,
      [mainLineLastMove.to]: lastMoveStyle,
    }
  }

  const commentary = useMemo(() => {
    if (exploring || !mainLineLastMove || !lastMoveClassification) return null
    const evalBefore = analysis[ply - 1]
    const betterSan =
      evalBefore?.bestMove && evalBefore.bestMove !== mainLineLastMove.from + mainLineLastMove.to
        ? sanForUci(fenAtPly(moves, ply - 1), evalBefore.bestMove)
        : null
    return explainMove({ move: mainLineLastMove, classification: lastMoveClassification, betterSan })
  }, [exploring, mainLineLastMove, lastMoveClassification, analysis, ply, moves])

  const arrows = []
  if (currentEval?.bestMove && currentEval.bestMove !== '(none)') {
    arrows.push({
      startSquare: currentEval.bestMove.slice(0, 2),
      endSquare: currentEval.bestMove.slice(2, 4),
      color: BEST_MOVE_ARROW_COLOR,
    })
  }

  const movePairs = []
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      number: i / 2 + 1,
      white: { move: moves[i], ply: i + 1, index: i },
      black: moves[i + 1] ? { move: moves[i + 1], ply: i + 2, index: i + 1 } : null,
    })
  }

  return (
    <div className="page detail-page">
      <header className="page-header">
        <button className="link-button" onClick={onBack}>
          ← Back to games
        </button>
        <h2>
          {game.white.username} vs {game.black.username}
        </h2>
      </header>

      {!reviewMode && (
        <ReviewPanel
          game={game}
          status={reviewStatus}
          progress={progress}
          total={totalPlies + 1}
          onRerun={startAnalysis}
          onStartReview={() => setReviewMode(true)}
          error={reviewError}
          accuracy={accuracy}
          counts={counts}
          whiteProfile={whiteProfile}
          blackProfile={blackProfile}
          analysis={analysis}
          currentPly={exploring ? -1 : ply}
          onSelectPly={goToPly}
        />
      )}

      {reviewMode && (
      <div className="detail-layout">
        <button className="link-button back-to-report" onClick={() => setReviewMode(false)}>
          ← Back to report
        </button>
        <div className="board-column">
          <div className="board-row">
            <EvalBar evaluation={currentEval} orientation={orientation} />
            <Chessboard
              options={{
                id: 'review-board',
                position: displayFen,
                boardOrientation: orientation,
                allowDragging: true,
                squareStyles,
                arrows,
                onPieceDrop: handlePieceDrop,
              }}
            />
          </div>

          <MoveCommentary text={commentary} category={lastMoveClassification?.category} />

          {exploring && (
            <div className="explore-banner">
              <span>Exploring your own moves</span>
              <button className="link-button" onClick={() => setExplorePath([])}>
                Back to game
              </button>
            </div>
          )}

          <div className="nav-controls">
            <button onClick={() => goToPly(0)} disabled={ply === 0 && !exploring}>
              |◀
            </button>
            <button onClick={() => goToPly(ply - 1)} disabled={ply === 0 && !exploring}>
              ◀
            </button>
            <button onClick={() => goToPly(ply + 1)} disabled={ply === totalPlies && !exploring}>
              ▶
            </button>
            <button onClick={() => goToPly(totalPlies)} disabled={ply === totalPlies && !exploring}>
              ▶|
            </button>
          </div>
        </div>

        <div className="move-list-column">
          {game.opening && <p className="subtle">{game.opening}</p>}
          <ol className="move-list">
            {movePairs.map((pair) => (
              <li key={pair.number}>
                <span className="move-number">{pair.number}.</span>
                <MoveButton
                  san={pair.white.move.san}
                  active={!exploring && pair.white.ply === ply}
                  onClick={() => goToPly(pair.white.ply)}
                  classification={classifications[pair.white.index]}
                />
                {pair.black && (
                  <MoveButton
                    san={pair.black.move.san}
                    active={!exploring && pair.black.ply === ply}
                    onClick={() => goToPly(pair.black.ply)}
                    classification={classifications[pair.black.index]}
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
      )}
    </div>
  )
}
