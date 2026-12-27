// All the lessons, in the order they're best learned. talk.js explains how one
// is written, lessons/HOWTO.md how to write a good one, and
// scripts/check-lessons.mjs tests every board with the engine: run it after
// changing anything here.
import attack from './lessons/attack'
import backrank from './lessons/backrank'
import battery from './lessons/battery'
import between from './lessons/between'
import bishoprook from './lessons/bishoprook'
import carokann from './lessons/carokann'
import carokann2 from './lessons/carokann2'
import castling from './lessons/castling'
import check from './lessons/check'
import connect from './lessons/connect'
import count from './lessons/count'
import desperado from './lessons/desperado'
import discovered from './lessons/discovered'
import dutch from './lessons/dutch'
import early from './lessons/early'
import enpassant from './lessons/enpassant'
import escape from './lessons/escape'
import fork from './lessons/fork'
import french from './lessons/french'
import friedliver from './lessons/friedliver'
import guard from './lessons/guard'
import guards from './lessons/guards'
import helpers from './lessons/helpers'
import italian from './lessons/italian'
import kick from './lessons/kick'
import kingpawn from './lessons/kingpawn'
import kingsindian from './lessons/kingsindian'
import knight from './lessons/knight'
import knightpawn from './lessons/knightpawn'
import london from './lessons/london'
import loose from './lessons/loose'
import lure from './lessons/lure'
import mate2 from './lessons/mate2'
import matein1 from './lessons/matein1'
import matethreats from './lessons/matethreats'
import openfiles from './lessons/openfiles'
import outposts from './lessons/outposts'
import passed from './lessons/passed'
import pawn from './lessons/pawn'
import pin from './lessons/pin'
import pinned from './lessons/pinned'
import plan from './lessons/plan'
import protect from './lessons/protect'
import push from './lessons/push'
import qgd from './lessons/qgd'
import queenbishop from './lessons/queenbishop'
import queenking from './lessons/queenking'
import queenknight from './lessons/queenknight'
import queenmate from './lessons/queenmate'
import queenpawn from './lessons/queenpawn'
import queensgambit from './lessons/queensgambit'
import queensgambit2 from './lessons/queensgambit2'
import reading from './lessons/reading'
import rookbishop from './lessons/rookbishop'
import rookdraw from './lessons/rookdraw'
import rookend from './lessons/rookend'
import rookknight from './lessons/rookknight'
import rookmate from './lessons/rookmate'
import scandinavian from './lessons/scandinavian'
import shield from './lessons/shield'
import sicilian from './lessons/sicilian'
import skewer from './lessons/skewer'
import smothered from './lessons/smothered'
import square from './lessons/square'
import stalemate from './lessons/stalemate'
import start from './lessons/start'
import tempo from './lessons/tempo'
import threats from './lessons/threats'
import tradeup from './lessons/tradeup'
import trapped from './lessons/trapped'
import traps from './lessons/traps'
import traxler from './lessons/traxler'
import twoknights from './lessons/twoknights'
import tworooks from './lessons/tworooks'
import values from './lessons/values'
import winning from './lessons/winning'

export const CHAPTERS = [
  {
    id: 'basics',
    title: 'The basics',
    about: 'How the pieces move, and what they’re worth',
    lessons: [rookbishop, queenking, knight, pawn, values, castling, check, enpassant, reading],
  },
  {
    id: 'first',
    title: 'Fundamentals 1',
    about: 'Start well, finish well, lose nothing',
    lessons: [start, queenmate, rookmate, stalemate, loose, protect, escape, early],
  },
  {
    id: 'second',
    title: 'Fundamentals 2',
    about: 'Take, guard, and count',
    lessons: [matein1, count, tradeup, guards, shield, fork, passed, kick, threats],
  },
  { id: 'plans', title: 'Strategy 1', about: 'What to do when there’s nothing to take', lessons: [winning, outposts, push, connect, plan] },
  {
    id: 'tricks',
    title: 'Strategy 2',
    about: 'Win something by force',
    lessons: [pin, skewer, tempo, discovered, pinned, openfiles, trapped, battery, desperado, guard, lure, between],
  },
  {
    id: 'mates',
    title: 'Checkmate patterns',
    about: 'Know how to finish',
    lessons: [tworooks, backrank, matethreats, mate2, rookknight, bishoprook, smothered, queenknight, queenbishop, helpers, attack],
  },
  {
    id: 'openings',
    title: 'Openings',
    about: 'Good first moves for both colours',
    lessons: [
      french, dutch, queensgambit, queensgambit2, scandinavian, london, carokann, carokann2,
      italian, friedliver, traxler, sicilian, twoknights, qgd, kingsindian, traps,
    ],
  },
  {
    id: 'endgames',
    title: 'Endgames',
    about: 'Few pieces left, and every move counts',
    lessons: [kingpawn, queenpawn, knightpawn, square, rookend, rookdraw],
  },
]

const LESSONS = CHAPTERS.flatMap((chapter) => chapter.lessons)
export default LESSONS
export const lessonById = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson]))

// What's saved about lessons, without the ones that have been written anew
// since.
export const upToDate = (saved) => Object.fromEntries(Object.entries(saved).filter(([id, { version }]) => version === lessonById[id]?.version))

// What to do next: a lesson you've started, or else the first one that's left.
// If you know the rules already, the basics can wait.
export function nextLesson(finished, places, knowsRules) {
  const left = LESSONS.filter((lesson) => !finished[lesson.id])
  const started = left.find((lesson) => places[lesson.id])
  const [basics] = CHAPTERS
  return started ?? (knowsRules && left.find((lesson) => !basics.lessons.includes(lesson))) ?? left[0] ?? null
}
