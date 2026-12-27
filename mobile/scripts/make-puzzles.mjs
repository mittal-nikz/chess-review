// Turns a sample of Lichess's free puzzles (CC0, from the Lichess/chess-puzzles
// data on Hugging Face) into src/learn/puzzles.json, for endless practice. The
// ones shown in a lesson are left out.
//   node mobile/scripts/make-puzzles.mjs sample.json     (Node 24)
// The sample is a list of [fen, moves, rating, themes].
import fs from 'fs'
import { done, load } from './lesson-tools.mjs'

const { default: LESSONS } = await load('mobile/src/learn/lessons.js')
const place = (fen) => fen.split(' ').slice(0, 2).join(' ')
const shown = new Set(LESSONS.flatMap((lesson) => lesson.boards.map((board) => place(board.fen))))

// The first match names the puzzle.
const TOPICS = [
  ['mate1', /^mateIn1$/], ['mate2', /^mateIn2$/], ['mate3', /^mateIn[345]$/],
  ['fork', /^fork$/], ['pin', /^pin$/], ['skewer', /^skewer$|^xRayAttack$/], ['discovered', /^discovered|^doubleCheck$/],
  ['deflection', /^deflection$|^attraction$|^capturingDefender$|^interference$|^clearance$/], ['trapped', /^trappedPiece$/], ['hanging', /^hangingPiece$/],
  ['sacrifice', /^sacrifice$/], ['defence', /^defensiveMove$/], ['quiet', /^quietMove$|^intermezzo$|^zugzwang$/], ['attack', /^kingsideAttack$|^queensideAttack$|^exposedKing$|^attackingF2F7$/],
  ['pawns', /^promotion$|^advancedPawn$/], ['endgame', /Endgame$/],
]
const names = TOPICS.map(([name]) => name)
const rows = JSON.parse(fs.readFileSync(process.argv[2]))
  .filter(([fen, , rating]) => !shown.has(place(fen)) && rating <= 2500)
  .map(([fen, moves, rating, themes]) => {
    const topics = TOPICS.flatMap(([, test], i) => (themes.some((t) => test.test(t)) ? [i] : []))
    return topics.length ? [rating, `${fen.split(' ').slice(0, 4).join(' ')}|${moves}|${rating}|${topics.join(',')}`] : null
  })
  .filter(Boolean)
  .sort((a, b) => a[0] - b[0])
  .map(([, row]) => row)
fs.writeFileSync(new URL('../src/learn/puzzles.json', import.meta.url), JSON.stringify({ topics: names, puzzles: rows }).replaceAll('","', '",\n"') + '\n')
console.log('puzzles', rows.length, Object.fromEntries(names.map((n, i) => [n, rows.filter((r) => r.split('|')[3].split(',').includes(String(i))).length])))
await done()
