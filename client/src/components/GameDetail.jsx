import { useEffect, useMemo, useRef, useState } from 'react'
import { sideFor } from '../chessResult'
import { parseMoves, fenAtPly, applyMoves, sanForUci, terminalEval } from '../pgnUtil'
import { Engine } from '../engine'
import { reviewPositions } from '../review'
import { CLASSIFICATION_INFO, classifyMove } from '../classify'
import { moveScore, gameAccuracy } from '../accuracy'
import { explainMove } from '../explain'
import { loadCachedAnalysis, saveCachedAnalysis } from '../storage'
import { getPlayerProfile } from '../chesscomApi'
import ReviewPanel from './ReviewPanel'
import BoardView from './BoardView'

const LAST_MOVE_COLOR = 'rgba(255, 221, 51, 0.45)'
const MOVETIME_MS = 800
const BEST_MOVE_ARROW_COLOR = 'rgba(111, 174, 63, 0.9)'

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default function GameDetail({ game, username, boardOpen, onOpenBoard, onBack }) {
  const moves = useMemo(() => parseMoves(game.pgn), [game.pgn])
  const totalPlies = moves.length

  const [ply, setPly] = useState(0)
  const [analysis, setAnalysis] = useState(() => Array(totalPlies + 1).fill(null))
  const [analyzing, setAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [reviewError, setReviewError] = useState(null)
  const [flipped, setFlipped] = useState(false)
  const [selected, setSelected] = useState(null)
  const [showBetter, setShowBetter] = useState(false)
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
    setReviewError(null)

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

  const playedBlack = sideFor(game, username) === 'black'
  const orientation = playedBlack !== flipped ? 'black' : 'white'

  function clamp(n) {
    return Math.max(0, Math.min(totalPlies, n))
  }

  function resetExplore() {
    setExplorePath([])
    setSelected(null)
    setShowBetter(false)
  }

  function goToPly(p) {
    resetExplore()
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

  // "Show the better move" looks at the position before the move, without
  // leaving it in the move list.
  const showingBetter = showBetter && !exploring && ply > 0
  const displayFen = exploring
    ? exploreChess.fen()
    : showingBetter
      ? moves[ply - 1].before
      : mainLineFen

  // Both ways of trying a move: dragging a piece, or tapping it then a square.
  function playMove(from, to) {
    try {
      applyMoves(displayFen, []).move({ from, to, promotion: 'q' })
    } catch {
      return false
    }
    if (showingBetter) setPly(ply - 1)
    setShowBetter(false)
    setExplorePath((prev) => [...prev, { from, to, promotion: 'q' }])
    setSelected(null)
    return true
  }

  function handlePieceDrop({ sourceSquare, targetSquare }) {
    return Boolean(targetSquare) && playMove(sourceSquare, targetSquare)
  }

  function handleSquareClick({ square }) {
    if (selected && playMove(selected, square)) return
    const chess = applyMoves(displayFen, [])
    const piece = chess.get(square)
    setSelected(piece?.color === chess.turn() && square !== selected ? square : null)
  }

  const mainLineLastMove = ply > 0 ? moves[ply - 1] : null
  const lastMove = exploring
    ? explorePath[explorePath.length - 1]
    : showingBetter
      ? null
      : mainLineLastMove
  const lastMoveClassification = !exploring && ply > 0 ? classifications[ply - 1] : null
  const currentEval = exploring ? liveEval : analysis[showingBetter ? ply - 1 : ply]
  const betterMove =
    ply > 0 && analysis[ply - 1] ? sanForUci(moves[ply - 1].before, analysis[ply - 1].bestMove) : null

  const squareStyles = {}
  if (lastMove) {
    const color = lastMoveClassification && !exploring
      ? hexToRgba(CLASSIFICATION_INFO[lastMoveClassification.category].color, 0.5)
      : LAST_MOVE_COLOR
    squareStyles[lastMove.from] = { backgroundColor: color }
    squareStyles[lastMove.to] = { backgroundColor: color }
  }
  if (selected) {
    squareStyles[selected] = { backgroundColor: LAST_MOVE_COLOR }
    for (const target of applyMoves(displayFen, []).moves({ square: selected, verbose: true })) {
      squareStyles[target.to] = {
        ...squareStyles[target.to],
        backgroundImage: target.captured
          ? 'radial-gradient(circle, transparent 62%, rgba(0, 0, 0, 0.3) 64%)'
          : 'radial-gradient(circle, rgba(0, 0, 0, 0.3) 20%, transparent 22%)',
      }
    }
  }

  const commentary = useMemo(() => {
    if (exploring || !mainLineLastMove || !lastMoveClassification) return null
    const betterSan = betterMove === mainLineLastMove.san ? null : betterMove
    return explainMove({ move: mainLineLastMove, classification: lastMoveClassification, betterSan })
  }, [exploring, mainLineLastMove, lastMoveClassification, betterMove])

  const arrows = []
  if (currentEval?.bestMove && currentEval.bestMove !== '(none)') {
    arrows.push({
      startSquare: currentEval.bestMove.slice(0, 2),
      endSquare: currentEval.bestMove.slice(2, 4),
      color: BEST_MOVE_ARROW_COLOR,
    })
  }

  if (!boardOpen) {
    return (
      <ReviewPanel
        game={game}
        status={reviewStatus}
        progress={progress}
        total={totalPlies + 1}
        onBack={onBack}
        onRerun={startAnalysis}
        onStartReview={() => {
          goToPly(0)
          onOpenBoard()
        }}
        onSelectPly={(p) => {
          goToPly(p)
          onOpenBoard()
        }}
        error={reviewError}
        accuracy={accuracy}
        counts={counts}
        classifications={classifications}
        whiteProfile={whiteProfile}
        blackProfile={blackProfile}
        analysis={analysis}
      />
    )
  }

  return (
    <BoardView
      game={game}
      moves={moves}
      ply={ply}
      onSelectPly={goToPly}
      classifications={classifications}
      accuracy={accuracy}
      orientation={orientation}
      onFlip={() => setFlipped((f) => !f)}
      onBack={onBack}
      position={displayFen}
      squareStyles={squareStyles}
      arrows={arrows}
      badge={
        lastMoveClassification && !showingBetter
          ? { square: mainLineLastMove.to, category: lastMoveClassification.category }
          : null
      }
      betterMove={betterMove}
      showingBetter={showingBetter}
      onShowBetter={(show) => {
        setSelected(null)
        setShowBetter(show)
      }}
      onPieceDrop={handlePieceDrop}
      onSquareClick={handleSquareClick}
      evaluation={currentEval}
      exploring={exploring}
      onBackToGame={resetExplore}
      commentary={commentary}
      whiteProfile={whiteProfile}
      blackProfile={blackProfile}
    />
  )
}
